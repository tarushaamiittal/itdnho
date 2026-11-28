/**
 * Recompute a permalink's result using the PINNED dataset and model versions,
 * so old links reproduce exactly what was shared. Used by /p/[tool] and the OG route.
 */
import { loadDataset, outdatedPins, type DatasetId, type Pins } from '@/lib/data/registry'
import type { ModelMeta, Provenance } from '@/lib/data/types'
import type { Permalink } from '@/lib/permalink'
import { TOOLS } from '@/lib/tools'
import { AMENDMENT_MODELS, type AmendmentModelVersion, type HouseResult } from '@/lib/calc/amendment'
import { REPRESENTATION_MODELS, type RepresentationModelVersion, type Metric } from '@/lib/calc/representation'
import type { AllocationModelVersion } from '@/lib/calc/allocation'
import { runSimulation, type SimulationInputs, type SimulationResult } from '@/lib/simulation'

export type Computed =
  | {
      tool: 'amendment'
      lokSabha: HouseResult & { ayes: number }
      rajyaSabha: HouseResult & { ayes: number }
      basis: string
    }
  | {
      tool: 'representation'
      metric: Metric
      a: { code: string; value: number | null; seats: number | null }
      b: { code: string; value: number | null; seats: number | null }
      ratio: number | null
      national: number | null
      names: Record<string, { en: string; hi?: string }>
    }
  | { tool: 'simulation'; inputs: SimulationInputs; result: SimulationResult }

export interface ComputedPermalink {
  computed: Computed
  metas: Provenance[]
  model: ModelMeta
  outdatedDatasets: DatasetId[]
  outdatedModel: boolean
}

async function loadPinned(pins: Pins, ids: readonly DatasetId[]) {
  return Promise.all(ids.map((id) => loadDataset(id, pins[id])))
}

export async function computePermalink(p: Permalink): Promise<ComputedPermalink> {
  const spec = TOOLS[p.tool]
  const model = spec.models[p.model].MODEL
  const outdatedDatasets = outdatedPins(p.pins)
  const outdatedModel = p.model !== spec.currentModel
  const i = p.inputs

  if (p.tool === 'amendment') {
    const [houses] = await loadPinned(p.pins, spec.datasets)
    const m = AMENDMENT_MODELS[p.model as AmendmentModelVersion]
    const basis = i.basis as 'sanctioned' | 'sitting'
    const house = (pre: 'ls' | 'rs') => {
      const input = { sanctioned: +i[`${pre}_s`], vacancies: +i[`${pre}_v`], absent: +i[`${pre}_ab`], abstaining: +i[`${pre}_x`], ayes: +i[`${pre}_y`] }
      return { ...m.evaluateHouse(input, basis), ayes: input.ayes }
    }
    return {
      computed: { tool: 'amendment', lokSabha: house('ls'), rajyaSabha: house('rs'), basis },
      metas: [houses.meta], model, outdatedDatasets, outdatedModel,
    }
  }

  if (p.tool === 'representation') {
    const [regions, seats, population, electors] = await loadPinned(p.pins, spec.datasets)
    const m = REPRESENTATION_MODELS[p.model as RepresentationModelVersion]
    const table = m.buildTable(regions.data as never, seats.data as never, population.data as never, electors.data as never)
    const metric = i.metric as Metric
    const row = (code: string) => {
      const r = table.rows.find((x) => x.code === code)
      return { code, value: r ? m.metricValue(r, metric) : null, seats: r?.seats ?? null }
    }
    const a = row(String(i.a))
    const b = row(String(i.b))
    const names = Object.fromEntries((regions.data as { code: string; name: { en: string; hi?: string } }[]).map((r) => [r.code, r.name]))
    return {
      computed: {
        tool: 'representation', metric, a, b,
        ratio: a.value !== null && b.value ? a.value / b.value : null,
        national: metric === 'populationPerMP' ? table.totals.populationPerMP : table.totals.electorsPerMP,
        names,
      },
      metas: [regions.meta, seats.meta, population.meta, electors.meta], model, outdatedDatasets, outdatedModel,
    }
  }

  const [regions, seats, population] = await loadPinned(p.pins, spec.datasets)
  const inputs = i as unknown as SimulationInputs
  return {
    computed: { tool: 'simulation', inputs, result: runSimulation(inputs, seats.data as never, population.data as never, p.model as AllocationModelVersion) },
    metas: [regions.meta, seats.meta, population.meta], model, outdatedDatasets, outdatedModel,
  }
}

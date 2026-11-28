import { ALLOCATION_MODELS, type Method, type Rounding } from '@/lib/calc/allocation'
import type { RegionValues } from '@/lib/data/types'

export interface SimulationInputs {
  method: Method
  pct: number
  round: Rounding
  seats: number
  base: 'pop2011'
  min: number
  wr: Rounding
}

export interface SimulationRow { code: string; current: number; simulated: number; women: number }

export type SimulationResult =
  | { ok: true; rows: SimulationRow[]; total: number; womenCurrent: number; womenSimulated: number }
  | { ok: false; reason: 'missing_population' | 'infeasible' }

/** Run the allocation model at a given version. Pure: used by the page, permalinks and share cards. */
export function runSimulation(
  inputs: SimulationInputs,
  seats: RegionValues,
  population: RegionValues,
  modelVersion: keyof typeof ALLOCATION_MODELS = '1.0.0',
): SimulationResult {
  const model = ALLOCATION_MODELS[modelVersion]
  const current = seats.map((s) => ({ code: s.code, weight: s.value ?? 0 }))
  let alloc: { seats: Map<string, number>; total: number }
  try {
    if (inputs.method === 'uniform') {
      alloc = model.uniformIncrease(current, inputs.pct, inputs.round, inputs.min)
    } else {
      if (population.some((p) => p.value === null)) return { ok: false, reason: 'missing_population' }
      const pop = population.map((p) => ({ code: p.code, weight: p.value as number }))
      alloc = model.allocate(inputs.method, pop, inputs.seats, inputs.min)
    }
  } catch {
    return { ok: false, reason: 'infeasible' }
  }
  const curMap = new Map(current.map((c) => [c.code, c.weight]))
  const womenSim = model.womensReservation(alloc.seats, inputs.wr)
  const womenCur = model.womensReservation(curMap, inputs.wr)
  const rows = current.map((c) => ({
    code: c.code,
    current: c.weight,
    simulated: alloc.seats.get(c.code) ?? 0,
    women: womenSim.seats.get(c.code) ?? 0,
  }))
  return { ok: true, rows, total: alloc.total, womenCurrent: womenCur.total, womenSimulated: womenSim.total }
}

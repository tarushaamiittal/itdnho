/**
 * Shareable tools: their inputs, the datasets they read and the model
 * versions that can reproduce them. Permalinks and share cards accept only
 * the inputs declared here (numbers and enums: no free text).
 */
import type { DatasetId } from '@/lib/data/registry'
import type { ModelMeta } from '@/lib/data/types'
import { AMENDMENT_MODELS, CURRENT_AMENDMENT_MODEL, MEMBERSHIP_BASES } from '@/lib/calc/amendment'
import { CURRENT_REPRESENTATION_MODEL, METRICS, REPRESENTATION_MODELS } from '@/lib/calc/representation'
import { ALLOCATION_MODELS, CURRENT_ALLOCATION_MODEL, METHODS, ROUNDINGS } from '@/lib/calc/allocation'

export type InputSpec =
  | { kind: 'int'; min: number; max: number; default: number }
  | { kind: 'enum'; values: readonly string[]; default: string }
  | { kind: 'code'; default: string }

export interface ToolSpec {
  id: ToolId
  datasets: readonly DatasetId[]
  inputs: Record<string, InputSpec>
  models: Record<string, { MODEL: ModelMeta }>
  currentModel: string
}

export type ToolId = 'amendment' | 'representation' | 'simulation'

const int = (min: number, max: number, d: number): InputSpec => ({ kind: 'int', min, max, default: d })

export const TOOLS: Record<ToolId, ToolSpec> = {
  amendment: {
    id: 'amendment',
    datasets: ['houses'],
    inputs: {
      basis: { kind: 'enum', values: MEMBERSHIP_BASES, default: 'sanctioned' },
      ls_s: int(1, 2000, 543), ls_v: int(0, 2000, 0), ls_ab: int(0, 2000, 0), ls_x: int(0, 2000, 0), ls_y: int(0, 2000, 0),
      rs_s: int(1, 2000, 245), rs_v: int(0, 2000, 0), rs_ab: int(0, 2000, 0), rs_x: int(0, 2000, 0), rs_y: int(0, 2000, 0),
    },
    models: AMENDMENT_MODELS,
    currentModel: CURRENT_AMENDMENT_MODEL,
  },
  representation: {
    id: 'representation',
    datasets: ['regions', 'ls-seats', 'population-2011', 'electors-2024'],
    inputs: {
      metric: { kind: 'enum', values: METRICS, default: 'populationPerMP' },
      a: { kind: 'code', default: 'UP' },
      b: { kind: 'code', default: 'KL' },
    },
    models: REPRESENTATION_MODELS,
    currentModel: CURRENT_REPRESENTATION_MODEL,
  },
  simulation: {
    id: 'simulation',
    datasets: ['regions', 'ls-seats', 'population-2011'],
    inputs: {
      method: { kind: 'enum', values: METHODS, default: 'uniform' },
      pct: int(0, 200, 50),
      round: { kind: 'enum', values: ROUNDINGS, default: 'round' },
      seats: int(36, 2000, 816),
      base: { kind: 'enum', values: ['pop2011'], default: 'pop2011' },
      min: int(0, 10, 1),
      wr: { kind: 'enum', values: ROUNDINGS, default: 'round' },
    },
    models: ALLOCATION_MODELS,
    currentModel: CURRENT_ALLOCATION_MODEL,
  },
}

export function isToolId(x: string): x is ToolId {
  return x in TOOLS
}

export type ToolInputs = Record<string, number | string>

export function defaultInputs(tool: ToolId): ToolInputs {
  return Object.fromEntries(Object.entries(TOOLS[tool].inputs).map(([k, s]) => [k, s.default]))
}

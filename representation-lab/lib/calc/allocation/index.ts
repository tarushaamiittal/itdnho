import * as v1 from './v1'
export const ALLOCATION_MODELS = { '1.0.0': v1 } as const
export type AllocationModelVersion = keyof typeof ALLOCATION_MODELS
export const CURRENT_ALLOCATION_MODEL: AllocationModelVersion = '1.0.0'
export * from './v1'

import * as v1 from './v1'

/** Every published model version stays available so old permalinks reproduce. */
export const AMENDMENT_MODELS = { '1.0.0': v1 } as const
export type AmendmentModelVersion = keyof typeof AMENDMENT_MODELS
export const CURRENT_AMENDMENT_MODEL: AmendmentModelVersion = '1.0.0'
export * from './v1'

import * as v1 from './v1'
export const REPRESENTATION_MODELS = { '1.0.0': v1 } as const
export type RepresentationModelVersion = keyof typeof REPRESENTATION_MODELS
export const CURRENT_REPRESENTATION_MODEL: RepresentationModelVersion = '1.0.0'
export * from './v1'

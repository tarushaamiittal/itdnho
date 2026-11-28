/**
 * Feature flags. Simulation is "behind the provisional flag": it can be
 * switched off entirely with NEXT_PUBLIC_FEATURE_SIMULATION=off, and while
 * on, its model status (provisional) blocks share cards.
 */
export const FEATURES = {
  simulation: process.env.NEXT_PUBLIC_FEATURE_SIMULATION !== 'off',
} as const

/** Disclosure wording awaits team sign-off; flip to true once approved. */
export const DISCLOSURE_SIGNED_OFF = false

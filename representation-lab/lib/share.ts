import type { Status } from '@/lib/data/types'

export interface Gated {
  status: Status
  placeholder: boolean
}

export type ShareBlock = 'provisional' | 'placeholder' | null

/**
 * The single gate for share cards. Anything provisional (or placeholder,
 * which is always provisional) blocks sharing. Verified and hypothetical
 * inputs may be shared; hypothetical cards are watermarked.
 */
export function shareBlock(items: Gated[]): ShareBlock {
  if (items.some((i) => i.placeholder)) return 'placeholder'
  if (items.some((i) => i.status === 'provisional')) return 'provisional'
  return null
}

export function canShare(items: Gated[]): boolean {
  return shareBlock(items) === null
}

export function isHypothetical(items: Gated[]): boolean {
  return items.some((i) => i.status === 'hypothetical')
}

/** The weakest status among inputs, for display. */
export function combinedStatus(items: Gated[]): Status {
  if (items.some((i) => i.status === 'provisional' || i.placeholder)) return 'provisional'
  if (items.some((i) => i.status === 'hypothetical')) return 'hypothetical'
  return 'verified'
}

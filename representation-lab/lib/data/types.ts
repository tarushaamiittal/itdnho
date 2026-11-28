import type { Localized } from '@/lib/i18n/config'

/**
 * Every dataset and every model carries one of these statuses.
 *  - verified:     checked against an official primary source by a named reviewer.
 *  - provisional:  believed correct but not yet verified, or interpretation pending.
 *  - hypothetical: an explicit what-if; never a claim about the real world.
 */
export type Status = 'verified' | 'provisional' | 'hypothetical'
export const STATUSES: readonly Status[] = ['verified', 'provisional', 'hypothetical']

export interface Source {
  name: string
  /** Official URL where available. */
  url?: string
  /** Human-readable citation (document, table, page). */
  citation: string
}

export interface Provenance {
  id: string
  title: Localized
  /** Calendar version, e.g. 2026.11.0. Published versions are immutable. */
  version: string
  status: Status
  sources: Source[]
  /** When the source was published (ISO date). Null only for placeholder data. */
  publishedDate: string | null
  /** When we retrieved the source (ISO date). Null only for placeholder data. */
  retrievedDate: string | null
  /**
   * True when the figures are NOT taken from an official publication we
   * have checked. Placeholder data is always provisional and never shareable.
   */
  placeholder: boolean
  notes?: Localized
}

export interface Dataset<T> {
  meta: Provenance
  data: T
}

/** Metadata exported by every calculation model (lib/calc/*). */
export interface ModelMeta {
  id: string
  title: Localized
  version: string
  status: Status
  sources: Source[]
  publishedDate: string | null
  retrievedDate: string | null
  placeholder: false
  notes?: Localized
}

// ----- Dataset payloads -----------------------------------------------------

export type RegionKind = 'state' | 'ut'

export interface Region {
  code: string
  name: Localized
  kind: RegionKind
}

export interface RegionValue {
  code: string
  value: number | null
  /** Optional per-row note, e.g. a boundary caveat. */
  note?: Localized
}

export type RegionValues = RegionValue[]

export type HouseId = 'lok_sabha' | 'rajya_sabha'

export interface House {
  id: HouseId
  name: Localized
  sanctionedStrength: number
  vacancies: number
  note?: Localized
}

export type Position = 'support' | 'oppose' | 'abstain' | 'unknown'
export type PositionBasis = 'confirmed' | 'assumed'

export interface BlocRow {
  id: string
  name: Localized
  members: number | null
  position: Position
  basis: PositionBasis
  /** Required when basis === 'confirmed'. */
  citation?: Source
}

export interface Preset {
  id: string
  house: HouseId
  name: Localized
  blocs: BlocRow[]
}

export interface TimelineEvent {
  id: string
  /** YYYY, YYYY-MM or YYYY-MM-DD; precision is preserved in display. */
  date: string
  title: Localized
  description: Localized
  status: Status
  /** Empty array renders as "citation pending". */
  citations: Source[]
}

export interface DocumentRecord {
  id: string
  title: Localized
  kind: 'bill' | 'act' | 'report' | 'order' | 'other'
  date: string | null
  availability: 'available' | 'not_yet_available' | 'not_yet_checked'
  source?: Source
}

export interface PositionRecord {
  id: string
  actor: { kind: 'party' | 'mp'; name: Localized; party?: string }
  stance: Exclude<Position, 'unknown'>
  summary: Localized
  date: string
  /** Mandatory: a position without a citation is rejected by validation. */
  citation: Source
}

export interface DivisionRecord {
  id: string
  date: string
  house: HouseId
  motion: Localized
  ayes: number
  noes: number
  abstentions: number | null
  result: 'carried' | 'negatived'
  citation: Source
}

export interface ComparisonCell {
  text: Localized
  citation: Source
}

export interface ComparisonRow {
  key: string
  label: Localized
  april: ComparisonCell | null
  november: ComparisonCell | null
}

export interface BillComparison {
  bills: { april: Localized; november: Localized }
  rows: ComparisonRow[]
}

import registry from '@/data/registry.json'
import { CATALOG } from './catalog.generated'
import type {
  BillComparison, Dataset, DivisionRecord, DocumentRecord, House, PositionRecord, Preset, Provenance,
  Region, RegionValues, Status, TimelineEvent,
} from './types'

/** Map of dataset id → payload type. Add new datasets here. */
export interface DatasetPayloads {
  regions: Region[]
  'ls-seats': RegionValues
  'population-2011': RegionValues
  'population-1971': RegionValues
  'electors-2024': RegionValues
  'projection-2051': RegionValues
  houses: House[]
  presets: Preset[]
  timeline: TimelineEvent[]
  documents: DocumentRecord[]
  positions: PositionRecord[]
  divisions: DivisionRecord[]
  'bill-comparison': BillComparison
}
export type DatasetId = keyof DatasetPayloads

type RegistryShape = {
  datasets: Record<string, { current: string; versions: Record<string, { sha256: string; status: string; placeholder: boolean }> }>
}
const REG = registry as RegistryShape

export function datasetIds(): DatasetId[] {
  return Object.keys(REG.datasets) as DatasetId[]
}

export function currentVersion(id: DatasetId): string {
  return REG.datasets[id].current
}

export function versionsOf(id: DatasetId): string[] {
  return Object.keys(REG.datasets[id]?.versions ?? {})
}

export function hasVersion(id: string, version: string): id is DatasetId {
  return !!REG.datasets[id]?.versions[version]
}

export function versionInfo(id: DatasetId, version: string): { status: Status; placeholder: boolean } | null {
  const v = REG.datasets[id]?.versions[version]
  return v ? { status: v.status as Status, placeholder: v.placeholder } : null
}

/** Load a dataset; omit version for the current one. Throws on unknown versions. */
export async function loadDataset<K extends DatasetId>(id: K, version?: string): Promise<Dataset<DatasetPayloads[K]>> {
  const v = version ?? currentVersion(id)
  const loader = CATALOG[`${id}@${v}`]
  if (!loader) throw new Error(`Unknown dataset version ${id}@${v}`)
  return (await loader()) as Dataset<DatasetPayloads[K]>
}

/** Pinned dataset versions for a calculation, e.g. { 'ls-seats': '2026.11.0' }. */
export type Pins = Partial<Record<DatasetId, string>>

export function currentPins(ids: readonly DatasetId[]): Pins {
  return Object.fromEntries(ids.map((id) => [id, currentVersion(id)])) as Pins
}

export function outdatedPins(pins: Pins): DatasetId[] {
  return (Object.keys(pins) as DatasetId[]).filter((id) => pins[id] !== currentVersion(id))
}

export type { Provenance }

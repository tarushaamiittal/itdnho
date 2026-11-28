/**
 * Representation metrics. Population per MP and electors per MP are distinct
 * branded types: the compiler rejects passing one where the other is expected,
 * and the UI never plots them on the same axis.
 */
import type { ModelMeta, Region, RegionValues } from '@/lib/data/types'

export const MODEL: ModelMeta = {
  id: 'representation-metrics',
  title: { en: 'Representation metrics', hi: 'प्रतिनिधित्व मापदंड' },
  version: '1.0.0',
  status: 'verified',
  sources: [{ name: 'Representation Lab methodology', citation: 'Arithmetic definitions: see Methodology page' }],
  publishedDate: '2026-11-28',
  retrievedDate: '2026-11-28',
  placeholder: false,
  notes: {
    en: 'Pure arithmetic (division and shares). Status of any result also depends on the input datasets.',
    hi: 'शुद्ध अंकगणित (भाग और हिस्सेदारी)। किसी परिणाम की स्थिति इनपुट डेटासेट पर भी निर्भर है।',
  },
}

declare const brand: unique symbol
type Brand<T, B extends string> = T & { readonly [brand]: B }
export type PopulationPerMP = Brand<number, 'PopulationPerMP'>
export type ElectorsPerMP = Brand<number, 'ElectorsPerMP'>

export function populationPerMP(population: number | null, seats: number | null): PopulationPerMP | null {
  if (population === null || seats === null || seats <= 0) return null
  return (population / seats) as PopulationPerMP
}

export function electorsPerMP(electors: number | null, seats: number | null): ElectorsPerMP | null {
  if (electors === null || seats === null || seats <= 0) return null
  return (electors / seats) as ElectorsPerMP
}

export type Metric = 'populationPerMP' | 'electorsPerMP'
export const METRICS: readonly Metric[] = ['populationPerMP', 'electorsPerMP']

export interface RepresentationRow {
  code: string
  region: Region
  seats: number | null
  population: number | null
  electors: number | null
  populationPerMP: PopulationPerMP | null
  electorsPerMP: ElectorsPerMP | null
  /** Share of all seats, 0–1. */
  seatShare: number | null
  /** Share of total population (among regions with data), 0–1. */
  populationShare: number | null
  electorShare: number | null
  /** Metric ÷ national value. >1 means each MP represents more people than average. */
  populationPerMPIndex: number | null
  electorsPerMPIndex: number | null
}

export interface RepresentationTable {
  rows: RepresentationRow[]
  totals: {
    seats: number
    population: number | null
    electors: number | null
    populationPerMP: PopulationPerMP | null
    electorsPerMP: ElectorsPerMP | null
  }
}

const byCode = (values: RegionValues | null) => new Map((values ?? []).map((v) => [v.code, v.value]))

/** Sum over regions; null if any region is missing (so national figures are never partial). */
function completeSum(codes: string[], map: Map<string, number | null>): number | null {
  let total = 0
  for (const c of codes) {
    const v = map.get(c)
    if (v === null || v === undefined) return null
    total += v
  }
  return total
}

export function buildTable(
  regions: Region[],
  seats: RegionValues,
  population: RegionValues | null,
  electors: RegionValues | null,
): RepresentationTable {
  const s = byCode(seats)
  const p = byCode(population)
  const e = byCode(electors)
  const codes = regions.map((r) => r.code)
  const totalSeats = completeSum(codes, s) ?? 0
  const totalPop = population ? completeSum(codes, p) : null
  const totalEl = electors ? completeSum(codes, e) : null
  const natPop = populationPerMP(totalPop, totalSeats)
  const natEl = electorsPerMP(totalEl, totalSeats)

  const rows = regions.map((region): RepresentationRow => {
    const seatsV = s.get(region.code) ?? null
    const popV = p.get(region.code) ?? null
    const elV = e.get(region.code) ?? null
    const ppm = populationPerMP(popV, seatsV)
    const epm = electorsPerMP(elV, seatsV)
    return {
      code: region.code,
      region,
      seats: seatsV,
      population: popV,
      electors: elV,
      populationPerMP: ppm,
      electorsPerMP: epm,
      seatShare: seatsV !== null && totalSeats > 0 ? seatsV / totalSeats : null,
      populationShare: popV !== null && totalPop ? popV / totalPop : null,
      electorShare: elV !== null && totalEl ? elV / totalEl : null,
      populationPerMPIndex: ppm !== null && natPop ? ppm / natPop : null,
      electorsPerMPIndex: epm !== null && natEl ? epm / natEl : null,
    }
  })
  return { rows, totals: { seats: totalSeats, population: totalPop, electors: totalEl, populationPerMP: natPop, electorsPerMP: natEl } }
}

export function metricValue(row: RepresentationRow, metric: Metric): number | null {
  return metric === 'populationPerMP' ? row.populationPerMP : row.electorsPerMP
}

/** Rank 1 = most people per MP (least represented per head). Ties share a rank. */
export function rank(rows: RepresentationRow[], metric: Metric): Map<string, number> {
  const withValue = rows
    .map((r) => ({ code: r.code, v: metricValue(r, metric) }))
    .filter((x): x is { code: string; v: number } => x.v !== null)
    .sort((a, b) => b.v - a.v)
  const out = new Map<string, number>()
  withValue.forEach((x, i) => {
    const prev = withValue[i - 1]
    out.set(x.code, prev && prev.v === x.v ? out.get(prev.code)! : i + 1)
  })
  return out
}

export interface Comparison {
  a: RepresentationRow
  b: RepresentationRow
  metric: Metric
  /** a's metric ÷ b's metric. */
  ratio: number | null
}

export function compare(table: RepresentationTable, codeA: string, codeB: string, metric: Metric): Comparison | null {
  const a = table.rows.find((r) => r.code === codeA)
  const b = table.rows.find((r) => r.code === codeB)
  if (!a || !b) return null
  const va = metricValue(a, metric)
  const vb = metricValue(b, metric)
  return { a, b, metric, ratio: va !== null && vb ? va / vb : null }
}

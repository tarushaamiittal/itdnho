import { describe, expect, it } from 'vitest'
import { buildTable, compare, populationPerMP, rank } from '@/lib/calc/representation/v1'
import type { Region } from '@/lib/data/types'

const regions: Region[] = [
  { code: 'A', name: { en: 'A' }, kind: 'state' },
  { code: 'B', name: { en: 'B' }, kind: 'state' },
  { code: 'C', name: { en: 'C' }, kind: 'ut' },
]
const seats = [{ code: 'A', value: 10 }, { code: 'B', value: 5 }, { code: 'C', value: 1 }]
const pop = [{ code: 'A', value: 1000 }, { code: 'B', value: 1000 }, { code: 'C', value: 200 }]

describe('representation', () => {
  it('computes per-MP metrics and indices against the national figure', () => {
    const t = buildTable(regions, seats, pop, null)
    expect(t.totals.seats).toBe(16)
    expect(t.totals.population).toBe(2200)
    expect(t.totals.populationPerMP).toBe(137.5)
    const b = t.rows.find((r) => r.code === 'B')!
    expect(b.populationPerMP).toBe(200)
    expect(b.populationPerMPIndex).toBeCloseTo(200 / 137.5)
    expect(b.seatShare).toBeCloseTo(5 / 16)
    expect(b.electorsPerMP).toBeNull()
    expect(t.totals.electors).toBeNull()
  })

  it('national totals are null when any region is missing', () => {
    const t = buildTable(regions, seats, [{ code: 'A', value: 1 }, { code: 'B', value: null }, { code: 'C', value: 1 }], null)
    expect(t.totals.population).toBeNull()
    expect(t.rows[0].populationPerMPIndex).toBeNull()
  })

  it('ranks with ties and compares two regions', () => {
    const t = buildTable(regions, seats, pop, null)
    const r = rank(t.rows, 'populationPerMP')
    expect(r.get('B')).toBe(1)
    expect(r.get('C')).toBe(1)
    expect(r.get('A')).toBe(3)
    expect(compare(t, 'B', 'A', 'populationPerMP')!.ratio).toBe(2)
  })

  it('rejects zero seats', () => {
    expect(populationPerMP(100, 0)).toBeNull()
  })
})

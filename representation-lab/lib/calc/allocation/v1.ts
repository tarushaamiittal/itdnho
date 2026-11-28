/**
 * Seat-allocation methods for the hypothetical simulation. Pure functions.
 * Nothing here describes what any bill does; the reported November approach
 * (uniform increase on current shares) is one option among several.
 */
import type { ModelMeta } from '@/lib/data/types'

export const MODEL: ModelMeta = {
  id: 'seat-allocation',
  title: { en: 'Seat allocation simulation', hi: 'सीट आवंटन सिमुलेशन' },
  version: '1.0.0',
  // Simulation is behind the provisional flag: no share cards until reviewed.
  status: 'provisional',
  sources: [
    { name: 'Balinski & Young, Fair Representation (2nd ed., 2001)', citation: 'Apportionment methods: Hamilton, Webster, Huntington–Hill' },
  ],
  publishedDate: null,
  retrievedDate: null,
  placeholder: false,
  notes: {
    en: 'Outputs are hypothetical. Method implementations are pending methodological review.',
    hi: 'परिणाम काल्पनिक हैं। विधियों की कार्यप्रणाली समीक्षा लंबित है।',
  },
}

export type Rounding = 'round' | 'ceil' | 'floor'
export const ROUNDINGS: readonly Rounding[] = ['round', 'ceil', 'floor']
export type Method = 'uniform' | 'hamilton' | 'webster' | 'huntington-hill'
export const METHODS: readonly Method[] = ['uniform', 'hamilton', 'webster', 'huntington-hill']

export interface Weighted {
  code: string
  /** Population for proportional methods; current seats for uniform increase. */
  weight: number
}

export interface Allocation {
  seats: Map<string, number>
  total: number
}

function roundBy(x: number, r: Rounding): number {
  // Guard against floating error (e.g. 1.5 * 25 = 37.5 exactly; 1.1 * 10 = 11.000000000000002).
  const y = Math.round(x * 1e9) / 1e9
  if (r === 'ceil') return Math.ceil(y)
  if (r === 'floor') return Math.floor(y)
  return Math.round(y) // half up
}

/** Increase each region's seats by `percent`%, rounding per region. Total is an output. */
export function uniformIncrease(current: Weighted[], percent: number, rounding: Rounding, minSeats = 1): Allocation {
  const seats = new Map<string, number>()
  let total = 0
  for (const r of current) {
    const s = Math.max(minSeats, roundBy(r.weight * (1 + percent / 100), rounding))
    seats.set(r.code, s)
    total += s
  }
  return { seats, total }
}

/** Hamilton / largest remainder with a per-region minimum. */
export function hamilton(pop: Weighted[], house: number, minSeats = 1): Allocation {
  assertFeasible(pop, house, minSeats)
  const fixed = new Map<string, number>()
  let free = pop
  let seatsLeft = house
  // Regions whose quota falls below the minimum get the minimum and leave the pool.
  for (;;) {
    const P = free.reduce((a, r) => a + r.weight, 0)
    const below = free.filter((r) => (r.weight / P) * seatsLeft < minSeats)
    if (below.length === 0) break
    for (const r of below) fixed.set(r.code, minSeats)
    seatsLeft -= below.length * minSeats
    free = free.filter((r) => !below.includes(r))
  }
  const P = free.reduce((a, r) => a + r.weight, 0)
  const quotas = free.map((r) => ({ code: r.code, q: (r.weight / P) * seatsLeft }))
  const seats = new Map(fixed)
  let given = 0
  for (const x of quotas) {
    const f = Math.floor(x.q)
    seats.set(x.code, f)
    given += f
  }
  quotas
    .map((x) => ({ code: x.code, rem: x.q - Math.floor(x.q) }))
    .sort((a, b) => b.rem - a.rem || a.code.localeCompare(b.code))
    .slice(0, seatsLeft - given)
    .forEach((x) => seats.set(x.code, seats.get(x.code)! + 1))
  return { seats, total: house }
}

/** Divisor methods via priority values: each next seat goes to the highest weight / d(n). */
function divisor(pop: Weighted[], house: number, minSeats: number, d: (n: number) => number): Allocation {
  assertFeasible(pop, house, minSeats)
  const seats = new Map(pop.map((r) => [r.code, minSeats]))
  let given = minSeats * pop.length
  while (given < house) {
    let best: Weighted | null = null
    let bestP = -Infinity
    for (const r of pop) {
      const den = d(seats.get(r.code)!)
      const pri = den === 0 ? Infinity : r.weight / den
      if (pri > bestP || (pri === bestP && best && r.code < best.code)) {
        best = r
        bestP = pri
      }
    }
    seats.set(best!.code, seats.get(best!.code)! + 1)
    given++
  }
  return { seats, total: house }
}

/** Webster / Sainte-Laguë: divisors n + 0.5. */
export const webster = (pop: Weighted[], house: number, minSeats = 1) => divisor(pop, house, minSeats, (n) => n + 0.5)

/** Huntington–Hill: divisors √(n(n+1)). Minimum is at least 1 by construction. */
export const huntingtonHill = (pop: Weighted[], house: number, minSeats = 1) =>
  divisor(pop, house, Math.max(1, minSeats), (n) => Math.sqrt(n * (n + 1)))

function assertFeasible(pop: Weighted[], house: number, minSeats: number) {
  if (!Number.isInteger(house) || house <= 0) throw new Error('house must be a positive integer')
  if (minSeats * pop.length > house) throw new Error('minimum seats exceed house size')
  if (pop.some((r) => !(r.weight >= 0))) throw new Error('weights must be non-negative')
}

export function allocate(method: Exclude<Method, 'uniform'>, pop: Weighted[], house: number, minSeats = 1): Allocation {
  if (method === 'hamilton') return hamilton(pop, house, minSeats)
  if (method === 'webster') return webster(pop, house, minSeats)
  return huntingtonHill(pop, house, minSeats)
}

/** Seats reserved for women per region: one-third, with an explicit rounding rule. */
export function womensReservation(seats: Map<string, number>, rounding: Rounding): Allocation {
  const out = new Map<string, number>()
  let total = 0
  for (const [code, s] of seats) {
    const r = roundBy(s / 3, rounding)
    out.set(code, r)
    total += r
  }
  return { seats: out, total }
}

/** Project a population forward at a constant annual growth rate (percent). */
export function project(pop: number, annualPercent: number, years: number): number {
  return Math.round(pop * Math.pow(1 + annualPercent / 100, years))
}

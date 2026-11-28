import { describe, expect, it } from 'vitest'
import { hamilton, huntingtonHill, uniformIncrease, webster, womensReservation } from '@/lib/calc/allocation/v1'

const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0)

describe('uniform increase', () => {
  it('rounding rule changes the total for odd-seat regions', () => {
    const cur = [{ code: 'A', weight: 25 }, { code: 'B', weight: 2 }, { code: 'C', weight: 1 }]
    expect(uniformIncrease(cur, 50, 'floor').total).toBe(37 + 3 + 1)
    expect(uniformIncrease(cur, 50, 'ceil').total).toBe(38 + 3 + 2)
    expect(uniformIncrease(cur, 50, 'round').total).toBe(38 + 3 + 2)
    expect(uniformIncrease(cur, 10, 'round').seats.get('B')).toBe(2)
  })
})

describe('apportionment', () => {
  const pop = [
    { code: 'A', weight: 5_000_000 },
    { code: 'B', weight: 3_000_000 },
    { code: 'C', weight: 1_900_000 },
    { code: 'D', weight: 100_000 },
  ]
  for (const [name, fn] of [['hamilton', hamilton], ['webster', webster], ['huntington-hill', huntingtonHill]] as const) {
    it(`${name} fills the house exactly and honours the minimum`, () => {
      const a = fn(pop, 100, 2)
      expect(sum(a.seats)).toBe(100)
      expect(a.seats.get('D')!).toBeGreaterThanOrEqual(2)
    })
  }
  it('hamilton matches a hand-worked example', () => {
    const a = hamilton(pop, 10, 0)
    expect([...a.seats.entries()]).toEqual([['A', 5], ['B', 3], ['C', 2], ['D', 0]])
  })
  it('rejects infeasible minimums', () => {
    expect(() => webster(pop, 3, 1)).toThrow()
  })
})

describe("women's reservation", () => {
  it('one-third per region with explicit rounding', () => {
    const seats = new Map([['A', 80], ['B', 1], ['C', 2]])
    expect(womensReservation(seats, 'round').seats.get('A')).toBe(27)
    expect(womensReservation(seats, 'floor').total).toBe(26 + 0 + 0)
    expect(womensReservation(seats, 'ceil').total).toBe(27 + 1 + 1)
  })
})

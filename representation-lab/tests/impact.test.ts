import { describe, expect, it } from 'vitest'
import { computeImpact, stateResults } from '@/lib/impact'
import { loadDataset } from '@/lib/data/registry'

describe('impact figures', () => {
  it('match hand-worked values from the sources', async () => {
    const seats = await loadDataset('ls-seats')
    const i = computeImpact(seats.data)
    expect(i.extraMPs).toBe(307)
    // 2,86,000 × 12 = 34,32,000 per MP per year; × 307 = 105.36 crore.
    expect(i.payCrore).toBe(105)
    expect(i.mpladsCrore).toBe(1535)
    expect(i.totalCrore).toBe(1640)
    expect(i.lessTimePct).toBe(36)
    // UP 80 + Bihar 40 + MP 29 + Rajasthan 25 = 174; South 25+17+28+20+39 = 129.
    expect(i.gapBefore).toBe(45)
    expect(i.gapAfter).toBe(68)
    expect(i.upNew).toBe(40)
    expect(i.tnNow).toBe(39)
  })
})

describe('Check my State', () => {
  it('shows more seats but the same share of Parliament', async () => {
    const seats = await loadDataset('ls-seats')
    const all = stateResults(seats.data)
    const up = all.find((r) => r.code === 'UP')!
    expect([up.now, up.after, up.added]).toEqual([80, 120, 40])
    // 40 MPs × ₹5.3432 crore = 213.7 → 214.
    expect(up.costCrore).toBe(214)
    const tn = all.find((r) => r.code === 'TN')!
    expect([tn.now, tn.after, tn.added]).toEqual([39, 59, 20])
    for (const r of all) expect(Math.abs(r.shareAfter - r.shareNow)).toBeLessThan(0.2)
    expect(all.reduce((a, r) => a + r.now, 0)).toBe(543)
  })
})

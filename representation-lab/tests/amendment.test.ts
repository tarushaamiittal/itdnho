import { describe, expect, it } from 'vitest'
import { evaluateHouse, minMoreThanHalf, minTwoThirds, validate } from '@/lib/calc/amendment/v1'

const base = { sanctioned: 543, vacancies: 0, absent: 0, abstaining: 0, ayes: 0 }

describe('thresholds', () => {
  it('more than half', () => {
    expect(minMoreThanHalf(543)).toBe(272)
    expect(minMoreThanHalf(544)).toBe(273)
    expect(minMoreThanHalf(245)).toBe(123)
    expect(minMoreThanHalf(0)).toBe(1)
  })
  it('two-thirds', () => {
    expect(minTwoThirds(543)).toBe(362)
    expect(minTwoThirds(300)).toBe(200)
    expect(minTwoThirds(301)).toBe(201)
    expect(minTwoThirds(0)).toBe(0)
  })
})

describe('evaluateHouse: Lok Sabha', () => {
  it('full house: 362 passes, 361 fails test B only', () => {
    const pass = evaluateHouse({ ...base, ayes: 362 })
    expect(pass.pass).toBe(true)
    expect(pass.noes).toBe(181)
    const fail = evaluateHouse({ ...base, ayes: 361 })
    expect(fail.testA.pass).toBe(true)
    expect(fail.testB.pass).toBe(false)
    expect(fail.pass).toBe(false)
    expect(fail.margin).toBe(-1)
  })

  it('exactly two-thirds of present and voting passes test B', () => {
    // 300 present and voting: 200 ayes is exactly two-thirds.
    const r = evaluateHouse({ ...base, absent: 200, abstaining: 43, ayes: 200 })
    expect(r.presentAndVoting).toBe(300)
    expect(r.testB.pass).toBe(true)
    // But 200 is not more than half of 543.
    expect(r.testA.pass).toBe(false)
    expect(r.minAyes).toBe(272)
    expect(r.achievable).toBe(true)
  })

  it('exactly half of total membership fails test A', () => {
    const r = evaluateHouse({ sanctioned: 544, vacancies: 0, absent: 136, abstaining: 0, ayes: 272 })
    expect(r.testA.pass).toBe(false)
    expect(r.testB.pass).toBe(true)
  })

  it('abstentions shrink present-and-voting but not total membership', () => {
    const r = evaluateHouse({ ...base, abstaining: 100, ayes: 296 })
    expect(r.presentAndVoting).toBe(443)
    expect(r.testB.minAyes).toBe(296)
    expect(r.pass).toBe(true)
  })

  it('vacancies: sanctioned basis vs sitting basis', () => {
    const input = { sanctioned: 543, vacancies: 5, absent: 0, abstaining: 0, ayes: 359 }
    const s = evaluateHouse(input, 'sanctioned')
    expect(s.totalMembership).toBe(543)
    expect(s.testA.minAyes).toBe(272)
    const t = evaluateHouse(input, 'sitting')
    expect(t.totalMembership).toBe(538)
    expect(t.testA.minAyes).toBe(270)
    expect(s.presentAndVoting).toBe(538)
    expect(s.testB.minAyes).toBe(359)
    expect(s.pass && t.pass).toBe(true)
  })

  it('all abstain: nobody present and voting, test A still fails', () => {
    const r = evaluateHouse({ ...base, abstaining: 543 })
    expect(r.presentAndVoting).toBe(0)
    expect(r.testB.pass).toBe(true)
    expect(r.testA.pass).toBe(false)
    expect(r.achievable).toBe(false)
    expect(r.pass).toBe(false)
  })

  it('unachievable when too few members are present', () => {
    const r = evaluateHouse({ ...base, absent: 300, ayes: 243 })
    expect(r.achievable).toBe(false)
    expect(r.pass).toBe(false)
  })
})

describe('evaluateHouse: Rajya Sabha uses its own strength', () => {
  it('245 members', () => {
    const r = evaluateHouse({ sanctioned: 245, vacancies: 0, absent: 5, abstaining: 0, ayes: 160 })
    expect(r.presentAndVoting).toBe(240)
    expect(r.testA.minAyes).toBe(123)
    expect(r.testB.minAyes).toBe(160)
    expect(r.pass).toBe(true)
  })
})

describe('validation', () => {
  it('rejects bad input', () => {
    expect(validate({ ...base, ayes: 1.5 })).toEqual(['not_integer'])
    expect(validate({ ...base, absent: -1 })).toEqual(['negative'])
    expect(validate({ ...base, vacancies: 600 })).toContain('vacancies_exceed_strength')
    expect(validate({ ...base, absent: 400, abstaining: 200 })).toContain('absent_abstaining_exceed_sitting')
    expect(validate({ ...base, absent: 100, ayes: 500 })).toContain('ayes_exceed_present_voting')
    expect(evaluateHouse({ ...base, absent: 100, ayes: 500 }).pass).toBe(false)
  })
})

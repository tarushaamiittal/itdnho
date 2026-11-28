/**
 * Article 368(2) special-majority test, per House. Pure, integer-only.
 *
 *   Test A: ayes > half of the total membership of the House.
 *   Test B: ayes ≥ two-thirds of members present and voting.
 *
 * "Present and voting" excludes absentees and those who abstain.
 * Both tests must pass in each House separately.
 */
import type { ModelMeta } from '@/lib/data/types'

export const MODEL: ModelMeta = {
  id: 'amendment-art368',
  title: { en: 'Constitutional amendment majority (Article 368)', hi: 'संविधान संशोधन बहुमत (अनुच्छेद 368)' },
  version: '1.0.0',
  // Provisional until the constitutional reviewer signs off on the
  // total-membership basis. Changing status requires a version bump.
  status: 'provisional',
  sources: [
    { name: 'Constitution of India, Article 368(2)', citation: 'Special majority for amendment of the Constitution' },
    { name: 'Rules of Procedure and Conduct of Business in Lok Sabha', citation: 'Explanation on "total membership" for constitutional amendment bills' },
  ],
  publishedDate: null,
  retrievedDate: null,
  placeholder: false,
  notes: {
    en: 'Default "total membership" basis follows the Lok Sabha practice of counting the full strength of the House irrespective of vacancies. Pending constitutional review.',
    hi: '"कुल सदस्यता" का डिफ़ॉल्ट आधार लोकसभा की उस प्रथा पर है जिसमें रिक्तियों के बावजूद सदन की पूरी संख्या गिनी जाती है। संवैधानिक समीक्षा लंबित।',
  },
}

/**
 * sanctioned: total membership irrespective of vacancies (default).
 * sitting:    sanctioned strength minus vacancies (alternative, for comparison).
 */
export type MembershipBasis = 'sanctioned' | 'sitting'
export const MEMBERSHIP_BASES: readonly MembershipBasis[] = ['sanctioned', 'sitting']

export interface HouseInput {
  sanctioned: number
  vacancies: number
  absent: number
  abstaining: number
  ayes: number
}

export type InputError =
  | 'not_integer'
  | 'negative'
  | 'sanctioned_zero'
  | 'vacancies_exceed_strength'
  | 'absent_abstaining_exceed_sitting'
  | 'ayes_exceed_present_voting'

export interface TestResult {
  pass: boolean
  /** Smallest number of ayes that passes this test. */
  minAyes: number
}

export interface HouseResult {
  valid: boolean
  errors: InputError[]
  sitting: number
  presentAndVoting: number
  noes: number
  totalMembership: number
  testA: TestResult
  testB: TestResult
  /** Smallest ayes that passes both tests (may exceed presentAndVoting: then impossible). */
  minAyes: number
  /** ayes − minAyes; negative means short by that many. */
  margin: number
  /** True if both tests can be met with the given attendance. */
  achievable: boolean
  pass: boolean
}

export function validate(input: HouseInput): InputError[] {
  const errors: InputError[] = []
  const values = Object.values(input)
  if (values.some((v) => !Number.isInteger(v))) return ['not_integer']
  if (values.some((v) => v < 0)) return ['negative']
  if (input.sanctioned === 0) errors.push('sanctioned_zero')
  if (input.vacancies > input.sanctioned) errors.push('vacancies_exceed_strength')
  const sitting = input.sanctioned - input.vacancies
  if (input.absent + input.abstaining > sitting) errors.push('absent_abstaining_exceed_sitting')
  const pv = sitting - input.absent - input.abstaining
  if (input.ayes > Math.max(pv, 0)) errors.push('ayes_exceed_present_voting')
  return errors
}

/** Smallest integer a such that 2a > n. */
export const minMoreThanHalf = (n: number) => Math.floor(n / 2) + 1
/** Smallest integer a such that 3a ≥ 2n. */
export const minTwoThirds = (n: number) => Math.ceil((2 * n) / 3)

export function evaluateHouse(input: HouseInput, basis: MembershipBasis = 'sanctioned'): HouseResult {
  const errors = validate(input)
  const sitting = Math.max(input.sanctioned - input.vacancies, 0)
  const presentAndVoting = Math.max(sitting - input.absent - input.abstaining, 0)
  const noes = Math.max(presentAndVoting - input.ayes, 0)
  const totalMembership = basis === 'sanctioned' ? input.sanctioned : sitting

  const aMin = minMoreThanHalf(totalMembership)
  const bMin = minTwoThirds(presentAndVoting)
  const testA: TestResult = { pass: 2 * input.ayes > totalMembership, minAyes: aMin }
  const testB: TestResult = { pass: 3 * input.ayes >= 2 * presentAndVoting, minAyes: bMin }
  const minAyes = Math.max(aMin, bMin)
  const valid = errors.length === 0

  return {
    valid,
    errors,
    sitting,
    presentAndVoting,
    noes,
    totalMembership,
    testA,
    testB,
    minAyes,
    margin: input.ayes - minAyes,
    achievable: minAyes <= presentAndVoting,
    pass: valid && testA.pass && testB.pass,
  }
}

/**
 * Article 368(2) proviso: ratification by at least half of State legislatures
 * for amendments touching specified matters. Whether it applies to the
 * November bills is a legal question pending review, so the UI keeps this
 * slot disabled. Not evaluated in v1.
 */
export const STATE_RATIFICATION = { enabled: false as const, reason: 'legal_check_pending' as const }

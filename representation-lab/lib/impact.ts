/**
 * "What it means for you" figures. Every number is computed here from a
 * sourced constant or from the seat dataset, so the page can't drift from
 * its sources. Rounding is stated in the UI ("at least", "about").
 */
import type { RegionValues, Source } from '@/lib/data/types'

/** Reported cap after a 50% increase (press reports, 28 Nov 2026). */
export const PROPOSED_SEATS = 850
export const CURRENT_SEATS = 543

/** Per-MP monthly pay and allowances, revised by the Lok Sabha Secretariat on 27 Mar 2025 (w.e.f. 1 Apr 2023). */
export const MONTHLY = { salary: 124000, constituency: 87000, office: 75000 }
/** MPLADS entitlement per MP per year (MoSPI). */
export const MPLADS_PER_YEAR = 5_00_00_000

export const IMPACT_SOURCES: Record<'pay' | 'mplads' | 'hall' | 'dictatorship', Source> = {
  pay: { name: 'Lok Sabha Secretariat gazette notification, 27 Mar 2025', url: 'https://mpa.gov.in/sites/default/files/Gazette_Notification_by_LSS.pdf', citation: 'Salary ₹1,24,000; constituency allowance ₹87,000; office expense allowance ₹75,000 per month' },
  mplads: { name: 'MPLADS, Ministry of Statistics and Programme Implementation', url: 'https://mplads.mospi.gov.in', citation: '₹5 crore per MP per year' },
  hall: { name: 'Deccan Herald: India’s new Parliament building, a look at the numbers', url: 'https://www.deccanherald.com/india/indias-new-parliament-building-a-look-at-the-numbers-1221855.html', citation: 'Lok Sabha chamber with up to 888 seats' },
  dictatorship: { name: 'Siasat, 28 Nov 2026', url: 'https://www.siasat.com/delimitation-bill-pushes-india-towards-dictatorship-rahul-gandhi-3589169/', citation: 'Delimitation Bill pushes India towards dictatorship: Rahul Gandhi' },
}

const CRORE = 1_00_00_000
const NORTH_BIG4 = ['UP', 'BR', 'MP', 'RJ']
const SOUTH5 = ['AP', 'TS', 'KA', 'KL', 'TN']

export interface Impact {
  extraMPs: number
  payCrore: number
  mpladsCrore: number
  totalCrore: number
  lessTimePct: number
  gapBefore: number
  gapAfter: number
  upNew: number
  tnNow: number
}

export function computeImpact(seats: RegionValues): Impact {
  const s = new Map(seats.map((r) => [r.code, r.value ?? 0]))
  const extraMPs = PROPOSED_SEATS - CURRENT_SEATS
  const perMpYear = (MONTHLY.salary + MONTHLY.constituency + MONTHLY.office) * 12
  const payCrore = Math.floor((extraMPs * perMpYear) / CRORE)
  const mpladsCrore = (extraMPs * MPLADS_PER_YEAR) / CRORE
  const sum = (codes: string[]) => codes.reduce((a, c) => a + (s.get(c) ?? 0), 0)
  const gapBefore = sum(NORTH_BIG4) - sum(SOUTH5)
  return {
    extraMPs,
    payCrore,
    mpladsCrore,
    totalCrore: Math.floor(payCrore + mpladsCrore),
    lessTimePct: Math.round((1 - CURRENT_SEATS / PROPOSED_SEATS) * 100),
    gapBefore,
    gapAfter: Math.round(gapBefore * 1.5),
    upNew: Math.round((s.get('UP') ?? 0) * 0.5),
    tnNow: s.get('TN') ?? 0,
  }
}

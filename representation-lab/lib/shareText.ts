/**
 * Pre-written share messages. Fixed templates only: the variables are numbers,
 * validated region names and enum labels, never visitor-typed text.
 * Dataset figures are included only when the datasets are not placeholders.
 */
import type { Locale } from '@/lib/i18n/config'
import { format, numberFormatter, type Messages } from '@/lib/i18n/dictionary'

type M = Pick<Messages, 'shareText' | 'simulate'>

export interface AmendmentShare { lsAyes: number; lsMin: number; lsPass: boolean; rsAyes: number; rsMin: number; rsPass: boolean }

export function amendmentMessage(x: AmendmentShare, m: M, locale: Locale): string {
  const nf = numberFormatter(locale)
  const t = m.shareText
  return format(t.amendment, {
    lsAyes: nf.format(x.lsAyes), lsMin: nf.format(x.lsMin), lsVerdict: x.lsPass ? t.passes : t.fails,
    rsAyes: nf.format(x.rsAyes), rsMin: nf.format(x.rsMin), rsVerdict: x.rsPass ? t.passes : t.fails,
  })
}

export interface RepresentationShare {
  metric: 'populationPerMP' | 'electorsPerMP'
  a: string; b: string
  va: number | null; vb: number | null
  /** False while any input dataset is a placeholder: then no figures are shared. */
  figures: boolean
}

export function representationMessage(x: RepresentationShare, m: M, locale: Locale): string {
  const t = m.shareText
  if (!x.figures || x.va === null || x.vb === null || x.vb === 0) return t.representationGeneric
  const nf = numberFormatter(locale, { maximumFractionDigits: 0 })
  const electors = x.metric === 'electorsPerMP'
  return format(electors ? t.representationElectors : t.representation, {
    a: x.a, b: x.b, va: nf.format(x.va), vb: nf.format(x.vb),
    ratio: (x.va / x.vb).toFixed(2), source: electors ? t.sourceElectors : t.sourcePopulation,
  })
}

export interface SimulationShare { method: keyof Messages['simulate']['methods']; total: number | null; women: number | null; figures: boolean }

export function simulationMessage(x: SimulationShare, m: M, locale: Locale): string {
  const t = m.shareText
  if (!x.figures || x.total === null || x.women === null) return t.simulationGeneric
  const nf = numberFormatter(locale)
  return format(t.simulation, { method: m.simulate.methods[x.method], total: nf.format(x.total), women: nf.format(x.women) })
}

/** Share-target URLs. Plain links: no third-party scripts. */
export function shareLinks(text: string, url: string) {
  const e = encodeURIComponent
  return {
    whatsapp: `https://wa.me/?text=${e(`${text} ${url}`)}`,
    x: `https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}`,
    telegram: `https://t.me/share/url?url=${e(url)}&text=${e(text)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
  }
}

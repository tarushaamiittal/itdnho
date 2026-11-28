import en from '@/messages/en.json'
import hi from '@/messages/hi.json'
import type { Locale } from './config'
import { INTL_TAG } from './config'

export type Messages = typeof en

const DICTIONARIES: Record<Locale, Messages> = {
  en,
  // Missing keys fall back to English at runtime; tests enforce completeness.
  hi: deepMerge(en, hi) as Messages,
}

export function getMessages(locale: Locale): Messages {
  return DICTIONARIES[locale]
}

/** Replace {name} placeholders. */
export function format(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`))
}

export function numberFormatter(locale: Locale, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(INTL_TAG[locale], options)
}

export function formatDate(iso: string, locale: Locale): string {
  // Accepts YYYY, YYYY-MM or YYYY-MM-DD; formats only the precision given.
  const parts = iso.split('-').map(Number)
  const [y, m, d] = parts
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1))
  const opts: Intl.DateTimeFormatOptions = { year: 'numeric', timeZone: 'UTC' }
  if (m) opts.month = 'short'
  if (d) opts.day = 'numeric'
  return new Intl.DateTimeFormat(INTL_TAG[locale], opts).format(date)
}

function deepMerge(base: unknown, over: unknown): unknown {
  if (typeof base !== 'object' || base === null || typeof over !== 'object' || over === null) {
    return over ?? base
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) }
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    out[k] = k in out ? deepMerge(out[k], v) : v
  }
  return out
}

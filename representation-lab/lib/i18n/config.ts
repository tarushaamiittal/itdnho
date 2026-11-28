/**
 * Locale registry. To add a language:
 *   1. add its code here and a label in LOCALE_LABELS,
 *   2. add messages/<code>.json with every key in messages/en.json
 *      (tests/i18n.test.ts fails otherwise),
 *   3. add <code> variants of MDX explainers (falls back to English).
 */
export const LOCALES = ['en', 'hi'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  hi: 'हिन्दी',
}

/** BCP-47 tag used for Intl number/date formatting. */
export const INTL_TAG: Record<Locale, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** A string available in every locale, as stored in datasets. */
export type Localized = { en: string } & Partial<Record<Locale, string>>

export function pick(text: Localized, locale: Locale): string {
  return text[locale] ?? text.en
}

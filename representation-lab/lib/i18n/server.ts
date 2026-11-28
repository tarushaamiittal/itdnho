import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { isLocale, LOCALES, type Locale } from './config'
import { getMessages, type Messages } from './dictionary'
import { SITE_URL } from '@/lib/site'

export type LocaleParams = { params: Promise<{ locale: string }> }

export async function resolve(params: Promise<{ locale: string }>): Promise<{ locale: Locale; m: Messages }> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return { locale, m: getMessages(locale) }
}

export function localeStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

/** Page metadata with per-language alternates. `path` excludes the locale prefix. */
export function pageMetadata(locale: Locale, m: Messages, path: string, title?: string, description?: string): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: title ? `${title} · ${m.site.name}` : m.site.name,
    description: description ?? m.site.tagline,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`])),
    },
    openGraph: { siteName: m.site.name, locale, type: 'website' },
  }
}

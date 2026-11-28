'use client'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { LOCALES, LOCALE_LABELS, type Locale } from '@/lib/i18n/config'

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}`
  const search = useSearchParams()
  const qs = search?.toString()
  return (
    <nav className="lang row" aria-label={label}>
      {LOCALES.map((l) => {
        if (l === locale) return <span key={l} aria-current="true" lang={l}>{LOCALE_LABELS[l]}</span>
        const rest = pathname.replace(/^\/[^/]+/, '')
        return (
          <Link key={l} href={`/${l}${rest}${qs ? `?${qs}` : ''}`} hrefLang={l} lang={l}>
            {LOCALE_LABELS[l]}
          </Link>
        )
      })}
    </nav>
  )
}

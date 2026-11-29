import Link from 'next/link'
import { Suspense } from 'react'
import type { Locale } from '@/lib/i18n/config'
import type { Messages } from '@/lib/i18n/dictionary'
import { LanguageSwitcher } from './LanguageSwitcher'
import { NavLinks } from './NavLinks'
import { IycLogo } from './Logo'

export function Header({ locale, m }: { locale: Locale; m: Messages }) {
  const n = m.nav
  const items = [
    { href: `/${locale}/explore`, label: n.explore },
    { href: `/${locale}/parliament`, label: n.parliament },
    { href: `/${locale}/understand`, label: n.understand },
    { href: `/${locale}/compare`, label: n.compare },
    { href: `/${locale}/data`, label: n.data },
    { href: `/${locale}/methodology`, label: n.methodology },
    { href: `/${locale}/sources`, label: n.sources },
    { href: `/${locale}/about`, label: n.about },
  ]
  return (
    <header className="site-header">
      <span className="tricolour" aria-hidden="true" />
      <div className="container">
        <div className="bar">
          <Link href={`/${locale}`} className="brand">
            <IycLogo className="iyc-logo" alt={m.site.logoAlt} />
            <span className="brand-text"><span className="b1">{m.site.org}</span><span className="b2">{m.site.name}</span></span>
          </Link>
          <div className="header-tools">
            <Suspense fallback={null}>
              <LanguageSwitcher locale={locale} label={n.language} />
            </Suspense>
          </div>
        </div>
        <nav className="desk-nav" aria-label={n.menu}>
          <NavLinks items={items} />
        </nav>
        <details className="nav-menu">
          <summary>{n.menu}</summary>
          <nav className="nav-panel" aria-label={n.menu}>
            <NavLinks items={items} />
          </nav>
        </details>
      </div>
    </header>
  )
}

import Link from 'next/link'
import type { Locale } from '@/lib/i18n/config'
import type { Messages } from '@/lib/i18n/dictionary'
import { DISCLOSURE_SIGNED_OFF } from '@/lib/flags'
import { IycLogo } from './Logo'

/** IYC disclosure: required on every page (see brief). Do not remove. */
export function Footer({ locale, m }: { locale: Locale; m: Messages }) {
  return (
    <footer className="site-footer" data-testid="disclosure-footer">
      <span className="tricolour" aria-hidden="true" />
      <div className="container">
        <IycLogo className="footer-logo" alt={m.site.logoAlt} />
        <p className="disclosure">{m.footer.disclosure}</p>
        {!DISCLOSURE_SIGNED_OFF && <p className="small">{m.footer.draft}</p>}
        <p><Link href={`/${locale}/about`}>{m.footer.aboutLink}</Link></p>
        <p className="small">{m.footer.dataNote}</p>
        <ul className="small">
          <li><Link href={`/${locale}/data`}>{m.nav.data}</Link></li>
          <li><Link href={`/${locale}/methodology`}>{m.nav.methodology}</Link></li>
          <li><Link href={`/${locale}/sources`}>{m.nav.sources}</Link></li>
          <li>{m.footer.license}</li>
        </ul>
      </div>
    </footer>
  )
}

import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadPageContent } from '@/lib/content'
import { IycLogo } from '@/components/Logo'
import { ExplainerVideo } from '@/components/ExplainerVideo'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/about', m.nav.about)
}

export default async function About({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const Content = await loadPageContent('about', locale)
  return (
    <article className="prose">
      <h1>{m.nav.about}</h1>
      <div className="panel disclosure-panel" data-testid="about-disclosure"><IycLogo className="footer-logo" alt={m.site.logoAlt} /><p><strong>{m.footer.disclosure}</strong></p></div>
      <h2>{m.home.walkTitle}</h2>
      <ExplainerVideo locale={locale} kind="walkthrough" title={m.home.walkTitle} unsupported={m.home.videoUnsupported} />
      <p className="small muted">{m.home.walkNote}</p>
      <Content />
    </article>
  )
}

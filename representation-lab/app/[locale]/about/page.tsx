import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadPageContent } from '@/lib/content'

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
      <p className="panel disclosure-panel" data-testid="about-disclosure"><strong>{m.footer.disclosure}</strong></p>
      <Content />
    </article>
  )
}

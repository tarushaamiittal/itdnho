import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadPageContent } from '@/lib/content'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/methodology', m.nav.methodology)
}

export default async function Methodology({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const Content = await loadPageContent('methodology', locale)
  return (
    <article className="prose">
      <h1>{m.nav.methodology}</h1>
      <Content />
    </article>
  )
}

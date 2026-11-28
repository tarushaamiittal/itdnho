import { notFound } from 'next/navigation'
import Link from 'next/link'
import { isLocale, LOCALES } from '@/lib/i18n/config'
import { getMessages } from '@/lib/i18n/dictionary'
import { pageMetadata } from '@/lib/i18n/server'
import { EXPLAINERS, loadExplainer, type ExplainerSlug } from '@/lib/content'

type Props = { params: Promise<{ locale: string; slug: string }> }

export const dynamicParams = false
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => EXPLAINERS.map((slug) => ({ locale, slug })))
}

async function parse(props: Props) {
  const { locale, slug } = await props.params
  if (!isLocale(locale) || !(EXPLAINERS as readonly string[]).includes(slug)) notFound()
  return { locale, slug: slug as ExplainerSlug, m: getMessages(locale) }
}

export async function generateMetadata(props: Props) {
  const { locale, slug, m } = await parse(props)
  return pageMetadata(locale, m, `/understand/${slug}`, m.understand.explainers[slug].title)
}

export default async function Explainer(props: Props) {
  const { locale, slug, m } = await parse(props)
  const { default: Content } = await loadExplainer(slug, locale)
  return (
    <article className="prose">
      <p className="small"><Link href={`/${locale}/understand`}>← {m.nav.understand}</Link></p>
      <h1>{m.understand.explainers[slug].title}</h1>
      <Content />
    </article>
  )
}

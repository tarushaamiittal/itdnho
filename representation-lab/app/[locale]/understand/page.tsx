import Link from 'next/link'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { EXPLAINERS } from '@/lib/content'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/understand', m.nav.understand)
}

export default async function Understand({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return (
    <>
      <h1>{m.nav.understand}</h1>
      <p className="lead">{m.understand.intro}</p>
      <div className="cards">
        {EXPLAINERS.map((slug) => (
          <Link key={slug} href={`/${locale}/understand/${slug}`} className="card">
            <h2>{m.understand.explainers[slug].title}</h2>
            <p><span className="badge neutral">{m.understand.pending}</span></p>
          </Link>
        ))}
      </div>
    </>
  )
}

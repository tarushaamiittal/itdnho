import Link from 'next/link'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/parliament', m.nav.parliament)
}

export default async function Parliament({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const l = m.parliament.links
  const items = [
    ['calculator', l.calculator, l.calculatorDesc],
    ['timeline', l.timeline, l.timelineDesc],
    ['documents', l.documents, l.documentsDesc],
    ['positions', l.positions, l.positionsDesc],
  ] as const
  return (
    <>
      <h1>{m.nav.parliament}</h1>
      <p className="lead">{m.parliament.intro}</p>
      <div className="cards">
        {items.map(([href, title, desc]) => (
          <Link key={href} href={`/${locale}/parliament/${href}`} className="card">
            <h2>{title}</h2>
            <p>{desc}</p>
          </Link>
        ))}
      </div>
    </>
  )
}

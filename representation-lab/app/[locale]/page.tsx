import Link from 'next/link'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { StatusBadge } from '@/components/StatusBadge'
import { HeroBanner } from '@/components/HeroBanner'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '')
}

export default async function Home({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const h = m.home
  const cards = [
    { href: 'explore', title: m.nav.explore, desc: h.cards.explore },
    { href: 'parliament', title: m.nav.parliament, desc: h.cards.parliament },
    { href: 'understand', title: m.nav.understand, desc: h.cards.understand },
    { href: 'compare', title: m.nav.compare, desc: h.cards.compare },
  ]
  return (
    <>
      <HeroBanner
        eyebrow={m.site.bannerEyebrow}
        title={m.site.bannerTitle}
        body={h.intro}
        cta={h.calculatorCta}
        ctaHref={`/${locale}/parliament/calculator`}
        alt={m.site.bannerAlt}
        legend={m.site.bannerLegend}
      />
      <p className="lead">{m.site.tagline}</p>
      <section className="panel" aria-labelledby="context-h">
        <h2 id="context-h">{h.contextTitle} <StatusBadge status="provisional" m={m.status} /></h2>
        <p>{h.contextBody}</p>
      </section>
      <div className="cards">
        {cards.map((c) => (
          <Link key={c.href} href={`/${locale}/${c.href}`} className="card">
            <h2>{c.title}</h2>
            <p>{c.desc}</p>
          </Link>
        ))}
      </div>
    </>
  )
}

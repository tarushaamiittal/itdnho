import Link from 'next/link'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadDataset } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { StatusBadge } from '@/components/StatusBadge'
import { SeatsCompare } from '@/components/SeatsCompare'
import { IycLogo } from '@/components/Logo'
import { ExplainerVideo } from '@/components/ExplainerVideo'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '', m.home.heroTitle, m.home.voteBody)
}

/** April 2026 vote on the 131st Amendment Bill: 298 for, 230 against (as reported). */
const APRIL_VOTE_QS = 'ls_s=543&ls_v=0&ls_ab=15&ls_x=0&ls_y=298'

export default async function Home({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const h = m.home
  const positions = await loadDataset('positions')
  const byId = new Map(positions.data.map((p) => [p.id, p]))
  const asks = [
    { title: h.ask1Title, pos: byId.get('rg-keep-543') },
    { title: h.ask2Title, pos: byId.get('rg-commission') },
    { title: h.ask3Title, pos: byId.get('rg-womens-reservation') },
  ]
  const heroSource = byId.get('rg-keep-543')?.citation
  const cards = [
    { href: 'explore', title: m.nav.explore, desc: h.cards.explore },
    { href: 'parliament', title: m.nav.parliament, desc: h.cards.parliament },
    { href: 'understand', title: m.nav.understand, desc: h.cards.understand },
    { href: 'compare', title: m.nav.compare, desc: h.cards.compare },
  ]
  return (
    <>
      <section className="hero home-hero" aria-labelledby="hero-h">
        <div className="hero-inner">
          <p className="eyebrow">{h.heroEyebrow}</p>
          <h1 id="hero-h">{h.heroTitle}</h1>
          <blockquote className="hero-quote">
            <p>{h.heroQuote}</p>
            <footer>
              {h.heroQuoteBy}
              {heroSource?.url && <> · <a href={heroSource.url} rel="noopener noreferrer">{h.sourceLabel}</a></>}
            </footer>
          </blockquote>
          <div className="row">
            <a className="button primary" href="#bill">{h.heroCtaBill}</a>
            <Link className="button ghost" href={`/${locale}/parliament/calculator?${APRIL_VOTE_QS}`}>{h.heroCtaVotes}</Link>
          </div>
          <div className="hero-built"><IycLogo className="hero-logo" alt={m.site.logoAlt} /><span>{m.footer.disclosure}</span></div>
        </div>
      </section>

      <section id="bill" className="home-block" aria-labelledby="bill-h">
        <h2 id="bill-h">{h.billTitle} <StatusBadge status="provisional" m={m.status} /></h2>
        <p className="muted small">{h.billNote}</p>
        <ol className="bill-points">
          <li>{h.bill1}</li>
          <li>{h.bill2}</li>
          <li>{h.bill3}</li>
          <li>{h.bill4}</li>
        </ol>
        <SeatsCompare nowLabel={m.site.bannerLegend} proposedLabel={h.bill1} />
      </section>

      <section className="home-block" aria-labelledby="ask-h">
        <h2 id="ask-h">{h.askTitle}</h2>
        <div className="ask-cards">
          {asks.map((a) => (
            <article key={a.title} className="ask-card">
              <h3>{a.title}</h3>
              {a.pos && <p>{pick(a.pos.summary, locale)}</p>}
              {a.pos?.citation.url && (
                <p className="small muted">
                  {pick(a.pos.actor.name, locale)} · <a href={a.pos.citation.url} rel="noopener noreferrer">{h.sourceLabel}: {a.pos.citation.name}</a>
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="home-block vote-block" aria-labelledby="vote-h">
        <h2 id="vote-h">{h.voteTitle}</h2>
        <p>{h.voteBody}</p>
        <div className="vote-bar" aria-hidden="true">
          <span className="for" style={{ width: `${(298 / 528) * 100}%` }}>298</span>
          <span className="against">230</span>
          <i className="needed" style={{ left: `${(352 / 528) * 100}%` }} />
        </div>
        <p className="small muted">{locale === 'hi' ? 'काली रेखा: 2/3 के लिए ज़रूरी 352 वोट' : 'Black line: 352 votes needed for two-thirds'}</p>
        <p><Link className="button primary" href={`/${locale}/parliament/calculator?${APRIL_VOTE_QS}`}>{h.voteCta}</Link></p>
      </section>

      <section className="home-block" aria-labelledby="video-h">
        <h2 id="video-h">{h.videoTitle}</h2>
        <ExplainerVideo locale={locale} title={h.videoTitle} unsupported={h.videoUnsupported} />
        <p className="small muted">{h.videoNote}</p>
      </section>

      <section className="home-block" aria-labelledby="explore-h">
        <h2 id="explore-h">{h.exploreTitle}</h2>
        <p className="muted">{h.intro}</p>
        <div className="cards">
          {cards.map((c) => (
            <Link key={c.href} href={`/${locale}/${c.href}`} className="card">
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

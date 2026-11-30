import Link from 'next/link'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadDataset } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { HeroSeats } from '@/components/HeroSeats'
import { IycLogo } from '@/components/Logo'
import { ExplainerVideo } from '@/components/ExplainerVideo'
import { DakuShare } from '@/components/DakuShare'
import { computeImpact, IMPACT_SOURCES, stateResults } from '@/lib/impact'
import { StateChecker } from '@/components/StateChecker'
import { LinesDemo } from '@/components/LinesDemo'
import { INTL_TAG } from '@/lib/i18n/config'
import { format, numberFormatter } from '@/lib/i18n/dictionary'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '', `${m.home.heroWarn} ${m.home.heroHeadline}`, m.home.heroLine)
}

/** April 2026 vote on the 131st Amendment Bill: 298 for, 230 against (as reported). */
const APRIL_VOTE_QS = 'ls_s=543&ls_v=0&ls_ab=15&ls_x=0&ls_y=298'

export default async function Home({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const h = m.home
  const [positions, seats, regions] = await Promise.all([loadDataset('positions'), loadDataset('ls-seats'), loadDataset('regions')])
  const names = new Map(regions.data.map((r) => [r.code, pick(r.name, locale)]))
  const checkRows = stateResults(seats.data).map((r) => ({ ...r, name: names.get(r.code) ?? r.code }))
  const c = h.check
  const imp = computeImpact(seats.data)
  const nf = numberFormatter(locale)
  const v = { crore: nf.format(imp.totalCrore), pay: nf.format(imp.payCrore), mplads: nf.format(imp.mpladsCrore), pct: imp.lessTimePct, before: imp.gapBefore, after: imp.gapAfter, up: imp.upNew, tn: imp.tnNow }
  const impacts = [
    { big: format(h.impact1Big, v), title: h.impact1Title, body: format(h.impact1Body, v), src: [IMPACT_SOURCES.pay, IMPACT_SOURCES.mplads] },
    { big: format(h.impact2Big, v), title: h.impact2Title, body: format(h.impact2Body, v), src: [] },
    { big: format(h.impact3Big, v), title: h.impact3Title, body: format(h.impact3Body, v), src: [seats.meta.sources[0]] },
    { big: h.impact4Big, title: h.impact4Title, body: h.impact4Body, src: [IMPACT_SOURCES.hall] },
  ]
  const byId = new Map(positions.data.map((p) => [p.id, p]))
  const asks = [
    { title: h.ask1Title, pos: byId.get('rg-keep-543') },
    { title: h.ask2Title, pos: byId.get('rg-commission') },
    { title: h.ask3Title, pos: byId.get('rg-womens-reservation') },
  ]
  const commissionSource = byId.get('rg-commission')?.citation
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
          <h1 id="hero-h" className="hero-headline"><span className="warn">{h.heroWarn}</span> {h.heroHeadline}</h1>
          <p className="hero-by">
            {h.heroIncBy}
            {commissionSource?.url && <> · <a href={commissionSource.url} rel="noopener noreferrer">{h.sourceLabel}</a></>}
          </p>
          <HeroSeats unit={h.heroUnit} />
          <p className="hero-line">{h.heroLine}</p>
          <div className="row">
            <a className="button primary" href="#steps">{h.heroCtaBill}</a>
            <Link className="button ghost" href={`/${locale}/parliament/calculator?${APRIL_VOTE_QS}`}>{h.heroCtaVotes}</Link>
          </div>
          <div className="hero-built"><IycLogo className="hero-logo" alt={m.site.logoAlt} /><span>{m.footer.disclosure}</span></div>
        </div>
      </section>

      <section id="daku" className="home-block" aria-labelledby="daku-h">
        <p className="eyebrow">{h.dakuEyebrow}</p>
        <h2 id="daku-h">{h.dakuTitle}</h2>
        <ExplainerVideo locale={locale} kind="daku" title={h.dakuTitle} unsupported={h.videoUnsupported} />
        <p className="small muted video-caption">{h.dakuNote}</p>
        <p className="video-caption"><DakuShare label={h.dakuShare} text={h.dakuShareText} /></p>
      </section>

      <section id="check" className="home-block" aria-labelledby="check-h">
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 id="check-h">{c.title}</h2>
        <StateChecker rows={checkRows} m={c} intlTag={INTL_TAG[locale]} />
        <p className="small muted">{c.note}</p>
      </section>

      <section id="lines" className="home-block" aria-labelledby="lines-h">
        <p className="eyebrow">{c.linesEyebrow}</p>
        <h2 id="lines-h">{c.linesTitle}</h2>
        <LinesDemo m={c} />
      </section>

      <section className="home-block" aria-labelledby="impact-h">
        <h2 id="impact-h">{h.impactTitle}</h2>
        <div className="impact-grid">
          {impacts.map((x) => (
            <article key={x.title} className="impact-card">
              <p className="impact-big">{x.big}</p>
              <h3>{x.title}</h3>
              <p>{x.body}</p>
              {x.src.length > 0 && (
                <p className="small muted">
                  {h.sourcesShort}:{' '}
                  {x.src.map((sr, i) => (
                    <span key={sr.name}>{i > 0 ? '; ' : ''}{sr.url ? <a href={sr.url} rel="noopener noreferrer">{sr.name}</a> : sr.name}</span>
                  ))}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section id="steps" className="home-block" aria-labelledby="steps-h">
        <h2 id="steps-h">{h.stepsTitle}</h2>
        <ol className="steps3">
          {[[h.step1Title, h.step1Body], [h.step2Title, h.step2Body], [h.step3Title, h.step3Body], [h.step4Title, h.step4Body]].map(([t, b], i) => (
            <li key={t}>
              <span className={`step-icon s${i}`} aria-hidden="true">{i + 1}</span>
              <div><h3>{t}</h3><p>{b}</p></div>
            </li>
          ))}
        </ol>
        <p className="muted small">{h.billNote}</p>
        <details className="explain">
          <summary>{h.detailsLabel}: {h.billTitle}</summary>
          <ol className="bill-points">
            <li>{h.bill1}</li>
            <li>{h.bill2}</li>
            <li>{h.bill3}</li>
            <li>{h.bill4}</li>
          </ol>
        </details>
      </section>

      <section className="home-block idea-block" aria-labelledby="idea-h">
        <h2 id="idea-h">{h.ideaTitle}</h2>
        <p>{h.ideaBody}</p>
        <blockquote className="idea-quote">
          <p>{h.ideaQuote}</p>
          <footer className="small"><a href={IMPACT_SOURCES.dictatorship.url} rel="noopener noreferrer">{IMPACT_SOURCES.dictatorship.name}</a></footer>
        </blockquote>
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
        <ExplainerVideo locale={locale} kind="lines" title={h.videoTitle} unsupported={h.videoUnsupported} />
        <p className="small muted video-caption">{h.videoNote}</p>
      </section>

      <section className="home-block" aria-labelledby="nerds-h">
        <div className="nerds">
          <p className="eyebrow">{c.nerdsEyebrow}</p>
          <h2 id="nerds-h">{c.nerdsTitle}</h2>
          <p className="small muted">{c.nerdsBody}</p>
          <ul>
            <li><Link href={`/${locale}/parliament/calculator`}>{c.nerdsCalc}</Link></li>
            <li><Link href={`/${locale}/explore/current`}>{c.nerdsPeople}</Link></li>
            <li><Link href={`/${locale}/explore/simulate`}>{c.nerdsSim}</Link></li>
          </ul>
        </div>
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

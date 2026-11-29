import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale, pick, type Locale } from '@/lib/i18n/config'
import { format, getMessages, numberFormatter, type Messages } from '@/lib/i18n/dictionary'
import { pageMetadata } from '@/lib/i18n/server'
import { decodePermalink, encodePermalink, type Permalink } from '@/lib/permalink'
import { isToolId, TOOLS } from '@/lib/tools'
import { computePermalink, type Computed } from '@/lib/compute'
import { currentPins } from '@/lib/data/registry'
import { shareBlock } from '@/lib/share'
import { StatusBanner } from '@/components/Banner'
import { ProvenanceNote } from '@/components/Provenance'
import { ShareBar } from '@/components/ShareBar'
import { amendmentMessage, representationMessage, simulationMessage } from '@/lib/shareText'
import type { Provenance } from '@/lib/data/types'

/** The same fixed-template message used by the share buttons. */
function messageFor(c: Computed, metas: Provenance[], m: Messages, locale: Locale): string {
  const figures = !metas.some((d) => d.placeholder)
  if (c.tool === 'amendment') {
    return amendmentMessage({
      lsAyes: c.lokSabha.ayes, lsMin: c.lokSabha.minAyes, lsPass: c.lokSabha.pass,
      rsAyes: c.rajyaSabha.ayes, rsMin: c.rajyaSabha.minAyes, rsPass: c.rajyaSabha.pass,
    }, m, locale)
  }
  if (c.tool === 'representation') {
    const name = (code: string) => (c.names[code] ? pick(c.names[code], locale) : code)
    return representationMessage({ metric: c.metric, figures, a: name(c.a.code), b: name(c.b.code), va: c.a.value, vb: c.b.value }, m, locale)
  }
  return simulationMessage({
    method: c.inputs.method, figures,
    total: c.result.ok ? c.result.total : null, women: c.result.ok ? c.result.womenSimulated : null,
  }, m, locale)
}

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string; tool: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

async function parse(props: Props) {
  const { locale, tool } = await props.params
  if (!isLocale(locale) || !isToolId(tool)) notFound()
  const sp = await props.searchParams
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(sp)) if (typeof v === 'string') q.set(k, v)
  return { locale, tool, decoded: decodePermalink(tool, q), m: getMessages(locale) }
}

const TOOL_PATH = { amendment: '/parliament/calculator', representation: '/explore/current', simulation: '/explore/simulate' } as const

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, tool, decoded, m } = await parse(props)
  const base = pageMetadata(locale, m, `/p/${tool}`, m.permalink.title)
  if (!decoded.ok) return { ...base, robots: { index: false } }
  const r = await computePermalink(decoded.value)
  const allowed = shareBlock([...r.metas, r.model]) === null
  const description = messageFor(r.computed, r.metas, m, locale)
  return {
    ...base,
    description,
    robots: { index: false },
    openGraph: {
      ...base.openGraph,
      title: m.permalink.title,
      description,
      // Result image only when the share gate allows it; otherwise the site banner.
      images: [allowed ? `/api/og/${tool}?${encodePermalink(decoded.value)}&l=${locale}` : `/${locale}/opengraph-image`],
    },
  }
}

export default async function PermalinkPage(props: Props) {
  const { locale, tool, decoded, m } = await parse(props)
  if (!decoded.ok) {
    return (
      <>
        <h1>{m.permalink.title}</h1>
        <div className="banner placeholder" role="alert"><p>{m.permalink.invalid}</p></div>
      </>
    )
  }
  const p = decoded.value
  const r = await computePermalink(p)
  const gated = [...r.metas, r.model]
  const current: Permalink = { ...p, model: TOOLS[tool].currentModel, pins: currentPins(TOOLS[tool].datasets) }
  const outdated = r.outdatedDatasets.length > 0 || r.outdatedModel
  const items = [...r.outdatedDatasets, ...(r.outdatedModel ? [`${r.model.id}`] : [])].join(', ')
  const toolQs = new URLSearchParams(Object.entries(p.inputs).map(([k, v]) => [k, String(v)])).toString()

  return (
    <>
      <h1>{m.permalink.title}</h1>
      {outdated ? (
        <div className="banner outdated" role="status" data-testid="outdated-banner">
          <p><strong>{m.outdated.title}.</strong> {format(m.outdated.body, { items })}</p>
          <p><Link href={`/${locale}/p/${tool}?${encodePermalink(current)}`}>{m.outdated.recompute}</Link></p>
        </div>
      ) : (
        <p className="small muted" data-testid="current-note">{m.outdated.current}</p>
      )}
      <StatusBanner items={gated} m={m.banner} />
      <div className="panel">
        <Summary c={r.computed} locale={locale} m={m} />
      </div>
      <p><Link className="button" href={`/${locale}${TOOL_PATH[tool]}?${toolQs}`}>{m.permalink.openTool}</Link></p>
      <ShareBar path={`/${locale}/p/${tool}?${encodePermalink(p)}`} ogPath={`/api/og/${tool}?${encodePermalink(p)}&l=${locale}`} block={shareBlock(gated)} text={messageFor(r.computed, r.metas, m, locale)} m={m.share} />
      <h2>{m.permalink.calculatedWith}</h2>
      <ProvenanceNote locale={locale} m={m} open items={[{ kind: 'model', meta: r.model }, ...r.metas.map((meta) => ({ kind: 'dataset' as const, meta }))]} />
    </>
  )
}

function Summary({ c, locale, m }: { c: Computed; locale: Locale; m: Messages }) {
  const nf = numberFormatter(locale, { maximumFractionDigits: 0 })
  if (c.tool === 'amendment') {
    const k = m.calculator
    const row = (name: string, h: typeof c.lokSabha) => (
      <tr key={name}>
        <td>{name}</td>
        <td className="num">{nf.format(h.ayes)}</td>
        <td className="num">{nf.format(h.minAyes)}</td>
        <td className={h.pass ? 'good' : 'bad'}><strong>{h.valid ? (h.pass ? k.pass : k.fail) : k.verdictInvalid}</strong></td>
      </tr>
    )
    const both = c.lokSabha.pass && c.rajyaSabha.pass
    return (
      <>
        <h2>{k.title}</h2>
        <p className={`verdict ${both ? 'pass' : 'fail'}`}>{both ? k.bothPass : k.bothFail}</p>
        <div className="table-wrap"><table>
          <thead><tr><th></th><th className="num">{k.fields.ayes}</th><th className="num">{format(k.needed, { n: '' }).trim()}</th><th></th></tr></thead>
          <tbody>{row(locale === 'hi' ? 'लोकसभा' : 'Lok Sabha', c.lokSabha)}{row(locale === 'hi' ? 'राज्यसभा' : 'Rajya Sabha', c.rajyaSabha)}</tbody>
        </table></div>
        <p className="small muted">{k.basis}: {k.bases[c.basis as 'sanctioned' | 'sitting']}</p>
      </>
    )
  }
  if (c.tool === 'representation') {
    const k = m.current
    const name = (code: string) => (c.names[code] ? pick(c.names[code], locale) : code)
    return (
      <>
        <h2>{k.metrics[c.metric]}</h2>
        <dl className="stats-grid">
          <div><dt>{name(c.a.code)}</dt><dd>{c.a.value === null ? k.missing : nf.format(c.a.value)}</dd></div>
          <div><dt>{name(c.b.code)}</dt><dd>{c.b.value === null ? k.missing : nf.format(c.b.value)}</dd></div>
          <div className="hl"><dt>{k.national}</dt><dd>{c.national === null ? k.missing : nf.format(c.national)}</dd></div>
        </dl>
        {c.ratio !== null && (
          <p className="compare-result">{format(k.compareResult, { a: name(c.a.code), b: name(c.b.code), ratio: c.ratio.toFixed(2), unit: c.metric === 'populationPerMP' ? k.compareUnitPopulation : k.compareUnitElectors })}</p>
        )}
      </>
    )
  }
  const s = m.simulate
  return (
    <>
      <h2>{s.title}</h2>
      <p>{s.methods[c.inputs.method]}</p>
      {c.result.ok ? (
        <>
          <p className="verdict invalid">{format(s.resultTotal, { total: nf.format(c.result.total) })}</p>
          <p>{format(s.womenSummary, { current: nf.format(c.result.womenCurrent), total: nf.format(c.result.total), simulated: nf.format(c.result.womenSimulated) })}</p>
        </>
      ) : (
        <p className="bad-text">{format(s.error, { reason: c.result.reason })}</p>
      )}
    </>
  )
}

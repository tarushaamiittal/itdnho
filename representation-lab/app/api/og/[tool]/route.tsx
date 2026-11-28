/**
 * Share-card renderer (edge). Fixed templates; only declared numeric/enum
 * inputs are accepted (decodePermalink), so no free text reaches the image.
 * Refuses to render a card when the share gate blocks (provisional/placeholder).
 * Cards are English-only in v1: the default edge font has no Devanagari glyphs.
 */
import { ImageResponse } from 'next/og'
import { decodePermalink } from '@/lib/permalink'
import { isToolId } from '@/lib/tools'
import { computePermalink, type Computed } from '@/lib/compute'
import { isHypothetical, shareBlock } from '@/lib/share'
import { SITE_NAME } from '@/lib/site'

export const runtime = 'edge'

const SIZE = { width: 1200, height: 630 }
const INK = '#14213d'
const fmt = (n: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)

function Frame({ children, footer, watermark }: { children: React.ReactNode; footer: string[]; watermark?: string }) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#f6f5f1', color: '#17181c', fontSize: 28, position: 'relative' }}>
      <div style={{ display: 'flex', background: INK, color: '#fff', padding: '24px 48px', fontSize: 30, fontWeight: 700, justifyContent: 'space-between' }}>
        <span>{SITE_NAME}</span>
        <span style={{ color: '#e9a23b' }}>Built for the Indian Youth Congress (IYC)</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '32px 48px' }}>{children}</div>
      <div style={{ display: 'flex', flexDirection: 'column', padding: '16px 48px 24px', fontSize: 18, color: '#5f6068', borderTop: '2px solid #e2dfd7' }}>
        {footer.map((f, i) => <span key={i}>{f}</span>)}
      </div>
      {watermark ? (
        <div style={{ position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center', fontSize: 120, fontWeight: 800, color: 'rgba(91,58,153,0.14)', transform: 'rotate(-12deg)' }}>{watermark}</div>
      ) : null}
    </div>
  )
}

const COL = { display: 'flex', flexDirection: 'column', width: '100%' } as const

function Body({ c }: { c: Computed }) {
  if (c.tool === 'amendment') {
    const both = c.lokSabha.pass && c.rajyaSabha.pass
    const house = (name: string, h: typeof c.lokSabha) => (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, background: '#fff', borderRadius: 16, padding: '20px 24px', marginRight: 16 }}>
        <span style={{ fontSize: 30, fontWeight: 700 }}>{name}</span>
        <span style={{ fontSize: 56, fontWeight: 800, color: h.pass ? '#17804a' : '#c2362b' }}>{h.pass ? 'Passes' : 'Fails'}</span>
        <span>{`Ayes ${fmt(h.ayes)} · needs ${fmt(h.minAyes)}`}</span>
        <span style={{ fontSize: 22, color: '#5f6068' }}>{`Present and voting ${fmt(h.presentAndVoting)}`}</span>
      </div>
    )
    return (
      <div style={COL}>
        <span style={{ fontSize: 26, color: '#2a5bd7', fontWeight: 700 }}>CONSTITUTIONAL AMENDMENT · ARTICLE 368</span>
        <span style={{ fontSize: 52, fontWeight: 800, margin: '8px 0 24px' }}>{both ? 'Passes in both Houses' : 'Does not pass in both Houses'}</span>
        <div style={{ display: 'flex', width: '100%' }}>{house('Lok Sabha', c.lokSabha)}{house('Rajya Sabha', c.rajyaSabha)}</div>
      </div>
    )
  }
  if (c.tool === 'representation') {
    const label = c.metric === 'populationPerMP' ? 'People per MP' : 'Electors per MP'
    const n = (code: string) => c.names[code]?.en ?? code
    const v = (x: number | null) => (x === null ? 'n/a' : fmt(x))
    return (
      <div style={COL}>
        <span style={{ fontSize: 26, color: '#2a5bd7', fontWeight: 700 }}>{label.toUpperCase()}</span>
        <span style={{ fontSize: 48, fontWeight: 800, margin: '8px 0 24px' }}>
          {c.ratio !== null ? `An MP in ${n(c.a.code)} represents ${c.ratio.toFixed(2)}× as many as in ${n(c.b.code)}` : 'Comparison'}
        </span>
        <div style={{ display: 'flex', fontSize: 32 }}>
          <span style={{ marginRight: 48 }}>{`${n(c.a.code)}: ${v(c.a.value)}`}</span>
          <span style={{ marginRight: 48 }}>{`${n(c.b.code)}: ${v(c.b.value)}`}</span>
          <span>{`National: ${v(c.national)}`}</span>
        </div>
      </div>
    )
  }
  return (
    <div style={COL}>
      <span style={{ fontSize: 26, color: '#5b3a99', fontWeight: 700 }}>HYPOTHETICAL SEAT ALLOCATION</span>
      <span style={{ fontSize: 52, fontWeight: 800, margin: '8px 0 24px' }}>
        {c.result.ok ? `A House of ${fmt(c.result.total)} seats` : 'Not computable'}
      </span>
      {c.result.ok ? <span>{`Seats reserved for women (one-third): ${fmt(c.result.womenSimulated)}`}</span> : null}
    </div>
  )
}

export async function GET(req: Request, ctx: { params: Promise<{ tool: string }> }) {
  const { tool } = await ctx.params
  const url = new URL(req.url)
  const plain = (text: string, status: number) =>
    new ImageResponse(
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: INK, color: '#fff', fontSize: 40, padding: 80, textAlign: 'center' }}>{text}</div>,
      { ...SIZE, status },
    )
  if (!isToolId(tool)) return plain('Unknown tool', 404)
  const decoded = decodePermalink(tool, url.searchParams)
  if (!decoded.ok) return plain('This link is not valid.', 400)

  const r = await computePermalink(decoded.value)
  const gated = [...r.metas, r.model]
  const block = shareBlock(gated)
  if (block) {
    return plain(
      block === 'placeholder'
        ? 'Share image unavailable: this result uses placeholder data.'
        : 'Share image unavailable: this result uses provisional data or a provisional model.',
      403,
    )
  }
  const sources = [...new Set(r.metas.flatMap((d) => d.sources.map((s) => s.name)))].slice(0, 2).join('; ')
  const versions = r.metas.map((d) => `${d.id}@${d.version}`).join(', ')
  const today = new Date().toISOString().slice(0, 10)
  const footer = [
    `Calculated ${today} · Model ${r.model.id} v${r.model.version} · Data ${versions}`,
    `Source: ${sources}`,
  ]
  return new ImageResponse(
    <Frame footer={footer} watermark={isHypothetical(gated) || tool === 'simulation' ? 'HYPOTHETICAL' : undefined}>
      <Body c={r.computed} />
    </Frame>,
    { ...SIZE, headers: { 'Cache-Control': 'public, max-age=86400, immutable' } },
  )
}


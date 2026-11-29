/**
 * Hand-rolled horizontal bar chart (SVG). One measure per chart, never mixed.
 * Pure component: usable from server or client components.
 */
export interface Bar {
  key: string
  label: string
  value: number | null
  /** Small text after the label, e.g. seat count. */
  sub?: string
  highlight?: boolean
}

const MAX_LABEL = 16
const short = (s: string) => (s.length > MAX_LABEL ? s.slice(0, MAX_LABEL - 1).trimEnd() + '…' : s)

export function BarChart({
  id, bars, reference, referenceLabel, formatValue, title, missingLabel, footer,
}: {
  id: string
  bars: Bar[]
  reference?: number | null
  referenceLabel?: string
  formatValue: (v: number) => string
  title: string
  missingLabel: string
  /** Printed inside the SVG so exported images carry their provenance. */
  footer?: string[]
}) {
  const W = 440
  const L = 138
  const R = 64
  const rowH = 24
  const top = reference ? 26 : 8
  const foot = footer ? 10 + footer.length * 13 : 8
  const H = top + bars.length * rowH + foot
  const max = Math.max(1, ...bars.map((b) => b.value ?? 0), reference ?? 0)
  const x = (v: number) => L + ((W - L - R) * v) / max

  return (
    <svg id={id} className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <title>{title}</title>
      {reference ? (
        <text x={x(reference)} y={14} textAnchor="middle" className="value" style={{ fontWeight: 600 }}>
          {referenceLabel} {formatValue(reference)}
        </text>
      ) : null}
      {bars.map((b, i) => {
        const y = top + i * rowH
        return (
          <g key={b.key}>
            <text x={L - 8} y={y + 16} textAnchor="end" className="label">
              {short(b.label)}
              {b.sub ? <tspan className="value"> {b.sub}</tspan> : null}
            </text>
            {b.value === null ? (
              <text x={L + 4} y={y + 16} className="value">{missingLabel}</text>
            ) : (
              <>
                <rect className={`bar${b.highlight ? ' hi' : ''}`} x={L} y={y + 4} width={Math.max(1, x(b.value) - L)} height={rowH - 8} rx={3}>
                  <title>{`${b.label}: ${formatValue(b.value)}`}</title>
                </rect>
                <text x={x(b.value) + 4} y={y + 16} className="value">{formatValue(b.value)}</text>
              </>
            )}
          </g>
        )
      })}
      {reference ? <line className="ref" x1={x(reference)} x2={x(reference)} y1={18} y2={top + bars.length * rowH} /> : null}
      {footer?.map((f, i) => (
        <text key={i} x={4} y={top + bars.length * rowH + 18 + i * 13} className="value" style={{ fontSize: 9 }}>{f}</text>
      ))}
    </svg>
  )
}

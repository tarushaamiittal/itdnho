'use client'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { buildTable, compare, metricValue, rank, METRICS, type Metric } from '@/lib/calc/representation'
import type { Region, RegionValues } from '@/lib/data/types'
import { pick, type Locale } from '@/lib/i18n/config'
import { format, numberFormatter, type Messages } from '@/lib/i18n/dictionary'
import { BarChart } from '@/components/charts/BarChart'
import { ExportButtons } from '@/components/charts/ExportButtons'
import { ShareBar } from '@/components/ShareBar'
import { representationMessage } from '@/lib/shareText'
import { encodePermalink, permalinkPath } from '@/lib/permalink'
import type { Pins } from '@/lib/data/registry'
import type { ShareBlock } from '@/lib/share'

type Sort = 'value' | 'name' | 'seats'

export function CurrentExplorer({
  locale, regions, seats, population, electors, pins, modelVersion, block, provenanceLine, figures, m,
}: {
  locale: Locale
  regions: Region[]
  seats: RegionValues
  population: RegionValues
  electors: RegionValues
  pins: Pins
  modelVersion: string
  block: ShareBlock
  provenanceLine: string[]
  /** False while any input dataset is a placeholder. */
  figures: boolean
  m: Pick<Messages, 'current' | 'share' | 'shareText' | 'simulate'>
}) {
  const c = m.current
  const nf = numberFormatter(locale, { maximumFractionDigits: 0 })
  const pf = numberFormatter(locale, { style: 'percent', maximumFractionDigits: 1 })
  const search = useSearchParams()
  const codes = new Set(regions.map((r) => r.code))
  const qp = (k: string, ok: (v: string) => boolean, d: string) => { const v = search?.get(k); return v && ok(v) ? v : d }
  const [metric, setMetric] = useState<Metric>(() => qp('metric', (v) => (METRICS as readonly string[]).includes(v), 'populationPerMP') as Metric)
  const [sort, setSort] = useState<Sort>('value')
  const [showUts, setShowUts] = useState(true)
  const [a, setA] = useState(() => qp('a', (v) => codes.has(v), 'UP'))
  const [b, setB] = useState(() => qp('b', (v) => codes.has(v), 'KL'))

  const table = useMemo(() => buildTable(regions, seats, population, electors), [regions, seats, population, electors])
  const ranks = useMemo(() => rank(table.rows, metric), [table, metric])
  const national = metric === 'populationPerMP' ? table.totals.populationPerMP : table.totals.electorsPerMP
  const hasData = table.rows.some((r) => metricValue(r, metric) !== null)
  const name = (r: Region) => pick(r.name, locale)

  const rows = table.rows
    .filter((r) => showUts || r.region.kind === 'state')
    .slice()
    .sort((x, y) => {
      if (sort === 'name') return name(x.region).localeCompare(name(y.region), locale)
      if (sort === 'seats') return (y.seats ?? 0) - (x.seats ?? 0)
      return (metricValue(y, metric) ?? -1) - (metricValue(x, metric) ?? -1)
    })

  const cmp = compare(table, a, b, metric)
  const unit = metric === 'populationPerMP' ? c.compareUnitPopulation : c.compareUnitElectors
  const link = { tool: 'representation' as const, model: modelVersion, pins, inputs: { metric, a, b } }
  const sorted = [...regions].sort((x, y) => name(x).localeCompare(name(y), locale))

  return (
    <>
      <div className="panel">
        <div className="fields">
          <div>
            <label htmlFor="metric">{c.metric}</label>
            <select id="metric" value={metric} onChange={(e) => setMetric(e.target.value as Metric)}>
              {METRICS.map((k) => <option key={k} value={k}>{c.metrics[k]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="sort">{c.sort}</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="value">{c.sortValue}</option>
              <option value="seats">{c.sortSeats}</option>
              <option value="name">{c.sortName}</option>
            </select>
          </div>
          <div className="field-full">
            <label className="inline" style={{ color: 'var(--text)' }}>
              <input type="checkbox" checked={showUts} onChange={(e) => setShowUts(e.target.checked)} /> {c.showUts}
            </label>
          </div>
        </div>
        <p className="small muted">{c.metricHelp[metric]}</p>
      </div>

      <section className="panel" aria-labelledby="chart-h">
        <h2 id="chart-h">{format(c.chartTitle, { metric: c.metrics[metric] })}</h2>
        {hasData ? (
          <>
            {national && <p className="small">{c.national}: <strong>{nf.format(national)}</strong></p>}
            <BarChart
              id="rep-chart"
              title={format(c.chartTitle, { metric: c.metrics[metric] })}
              bars={rows.map((r) => {
                const v = metricValue(r, metric)
                return { key: r.code, label: name(r.region), sub: r.seats !== null ? String(r.seats) : undefined, value: v, highlight: !!(v && national && v > national) }
              })}
              reference={national}
              referenceLabel={c.national}
              formatValue={(v) => nf.format(v)}
              missingLabel={c.missing}
              footer={provenanceLine}
            />
            <ExportButtons svgId="rep-chart" filename={`representation-${metric}`} labels={{ svg: c.exportSvg, png: c.exportPng }} />
          </>
        ) : (
          <div className="pending" role="note">{c.noData}</div>
        )}
      </section>

      {hasData && (
        <section className="panel" aria-labelledby="table-h">
          <h2 id="table-h" className="sr-only">{c.metrics[metric]}</h2>
          <div className="table-wrap">
            <table className="fit">
              <thead>
                <tr>
                  <th>{c.table.region}</th>
                  <th className="num">{c.table.seats}</th>
                  <th className="num hide-sm">{c.table.seatShare}</th>
                  <th className="num">{c.metrics[metric]}</th>
                  <th className="num">{c.table.index}</th>
                  <th className="num hide-sm">{c.table.rank}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const v = metricValue(r, metric)
                  const idx = metric === 'populationPerMP' ? r.populationPerMPIndex : r.electorsPerMPIndex
                  return (
                    <tr key={r.code}>
                      <td>{name(r.region)}</td>
                      <td className="num">{r.seats ?? c.missing}</td>
                      <td className="num hide-sm">{r.seatShare !== null ? pf.format(r.seatShare) : c.missing}</td>
                      <td className="num">{v !== null ? nf.format(v) : c.missing}</td>
                      <td className="num">{idx !== null ? `${idx.toFixed(2)}×` : c.missing}</td>
                      <td className="num hide-sm">{ranks.get(r.code) ?? c.missing}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel" aria-labelledby="cmp-h">
        <h2 id="cmp-h">{c.compareTitle}</h2>
        <div className="fields">
          <div>
            <label htmlFor="cmp-a">{c.compareA}</label>
            <select id="cmp-a" value={a} onChange={(e) => setA(e.target.value)}>
              {sorted.map((r) => <option key={r.code} value={r.code}>{name(r)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="cmp-b">{c.compareB}</label>
            <select id="cmp-b" value={b} onChange={(e) => setB(e.target.value)}>
              {sorted.map((r) => <option key={r.code} value={r.code}>{name(r)}</option>)}
            </select>
          </div>
        </div>
        {cmp && cmp.ratio !== null ? (
          <p className="compare-result" data-testid="compare-result">
            {format(c.compareResult, { a: name(cmp.a.region), b: name(cmp.b.region), ratio: cmp.ratio.toFixed(2), unit })}
          </p>
        ) : (
          <p className="small muted">{c.compareNoData}</p>
        )}
      </section>

      <ShareBar
        path={permalinkPath(locale, link)}
        ogPath={`/api/og/representation?${encodePermalink(link)}&l=${locale}`}
        block={block}
        text={representationMessage({
          metric, figures,
          a: cmp ? name(cmp.a.region) : a, b: cmp ? name(cmp.b.region) : b,
          va: cmp ? metricValue(cmp.a, metric) : null, vb: cmp ? metricValue(cmp.b, metric) : null,
        }, m, locale)}
        m={m.share}
      />
    </>
  )
}

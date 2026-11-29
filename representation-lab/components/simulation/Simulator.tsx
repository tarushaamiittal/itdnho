'use client'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { METHODS, ROUNDINGS, project, type Method, type Rounding } from '@/lib/calc/allocation'
import type { Region, RegionValues } from '@/lib/data/types'
import { pick, type Locale } from '@/lib/i18n/config'
import { format, numberFormatter, type Messages } from '@/lib/i18n/dictionary'
import { runSimulation, type SimulationInputs } from '@/lib/simulation'
import { encodePermalink, permalinkPath } from '@/lib/permalink'
import { TOOLS } from '@/lib/tools'
import type { Pins } from '@/lib/data/registry'
import type { ShareBlock } from '@/lib/share'
import { ShareBar } from '@/components/ShareBar'
import { simulationMessage } from '@/lib/shareText'

function initial(search: URLSearchParams | null): SimulationInputs {
  const spec = TOOLS.simulation.inputs
  const get = (k: string) => {
    const s = spec[k]
    const raw = search?.get(k)
    if (raw == null) return s.default
    if (s.kind === 'int') { const n = Number(raw); return Number.isInteger(n) && n >= s.min && n <= s.max ? n : s.default }
    if (s.kind === 'enum') return s.values.includes(raw) ? raw : s.default
    return s.default
  }
  return Object.fromEntries(Object.keys(spec).map((k) => [k, get(k)])) as unknown as SimulationInputs
}

export function Simulator({
  locale, regions, seats, population, pins, modelVersion, block, figures, m,
}: {
  locale: Locale
  regions: Region[]
  seats: RegionValues
  population: RegionValues
  pins: Pins
  modelVersion: string
  block: ShareBlock
  figures: boolean
  m: Pick<Messages, 'simulate' | 'share' | 'current' | 'shareText'>
}) {
  const s = m.simulate
  const search = useSearchParams()
  const [inp, setInp] = useState<SimulationInputs>(() => initial(search))
  const [growthHigh, setGrowthHigh] = useState(1.2)
  const [growthLow, setGrowthLow] = useState(0.5)
  const nf = numberFormatter(locale, { maximumFractionDigits: 0 })
  const pp = numberFormatter(locale, { maximumFractionDigits: 2, signDisplay: 'exceptZero' })
  const set = <K extends keyof SimulationInputs>(k: K, v: SimulationInputs[K]) => setInp((p) => ({ ...p, [k]: v }))
  const name = (code: string) => {
    const r = regions.find((x) => x.code === code)
    return r ? pick(r.name, locale) : code
  }

  const result = useMemo(() => runSimulation(inp, seats, population), [inp, seats, population])
  const totalCurrent = seats.reduce((a, r) => a + (r.value ?? 0), 0)

  // 2051 freeze view: illustrative only.
  const freeze = useMemo(() => {
    if (population.some((p) => p.value === null)) return null
    const pop = new Map(population.map((p) => [p.code, p.value as number]))
    const seat = new Map(seats.map((r) => [r.code, r.value ?? 0]))
    const totalPop = [...pop.values()].reduce((a, b) => a + b, 0)
    const natPerMP = totalPop / totalCurrent
    const projected = new Map<string, number>()
    for (const [code, p] of pop) {
      const high = p / (seat.get(code) || 1) > natPerMP
      projected.set(code, project(p, high ? growthHigh : growthLow, 2051 - 2011))
    }
    const totalProj = [...projected.values()].reduce((a, b) => a + b, 0)
    return seats
      .map((r) => {
        const frozen = (r.value ?? 0) / totalCurrent
        const proj = (projected.get(r.code) ?? 0) / totalProj
        return { code: r.code, frozen, proj, gap: (frozen - proj) * 100 }
      })
      .sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap))
  }, [population, seats, totalCurrent, growthHigh, growthLow])

  const link = { tool: 'simulation' as const, model: modelVersion, pins, inputs: { ...inp } as Record<string, string | number> }
  const proportional = inp.method !== 'uniform'
  const pf = numberFormatter(locale, { style: 'percent', maximumFractionDigits: 2 })

  return (
    <>
      <div className="panel">
        <div className="fields">
          <div className="field-full">
            <label htmlFor="method">{s.method}</label>
            <select id="method" value={inp.method} onChange={(e) => set('method', e.target.value as Method)}>
              {METHODS.map((k) => <option key={k} value={k}>{s.methods[k]}</option>)}
            </select>
          </div>
          {proportional ? (
            <>
              <div>
                <label htmlFor="seats">{s.totalSeats}</label>
                <input id="seats" type="number" min={36} max={2000} value={inp.seats} onChange={(e) => set('seats', Math.min(2000, Math.max(36, e.target.valueAsNumber || 36)))} />
              </div>
              <div>
                <label htmlFor="base">{s.censusBase}</label>
                <select id="base" value={inp.base} onChange={() => set('base', 'pop2011')}>
                  <option value="pop2011">{s.bases.pop2011}</option>
                  <option value="pop1971" disabled>{s.base1971Pending}</option>
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label htmlFor="pct">{s.percent}</label>
                <input id="pct" type="number" min={0} max={200} value={inp.pct} onChange={(e) => set('pct', Math.min(200, Math.max(0, e.target.valueAsNumber || 0)))} />
              </div>
              <div>
                <label htmlFor="round">{s.rounding}</label>
                <select id="round" value={inp.round} onChange={(e) => set('round', e.target.value as Rounding)}>
                  {ROUNDINGS.map((r) => <option key={r} value={r}>{s.roundings[r]}</option>)}
                </select>
              </div>
            </>
          )}
          <div>
            <label htmlFor="min">{s.minSeats}</label>
            <input id="min" type="number" min={0} max={10} value={inp.min} onChange={(e) => set('min', Math.min(10, Math.max(0, e.target.valueAsNumber || 0)))} />
          </div>
        </div>
        {!proportional && <p className="small muted">{s.baseCurrentNote}</p>}
      </div>

      {result.ok ? (
        <>
          <p className="verdict invalid" data-testid="sim-total">{format(s.resultTotal, { total: nf.format(result.total) })}</p>
          <section className="panel" aria-labelledby="women-h">
            <h2 id="women-h">{s.womenTitle}</h2>
            <label htmlFor="wr">{s.womenRounding}</label>
            <select id="wr" value={inp.wr} onChange={(e) => set('wr', e.target.value as Rounding)} style={{ maxWidth: '16rem' }}>
              {ROUNDINGS.map((r) => <option key={r} value={r}>{s.roundings[r]}</option>)}
            </select>
            <p>{format(s.womenSummary, { current: nf.format(result.womenCurrent), total: nf.format(result.total), simulated: nf.format(result.womenSimulated) })}</p>
          </section>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{s.table.region}</th><th className="num">{s.table.current}</th><th className="num">{s.table.simulated}</th>
                  <th className="num">{s.table.change}</th><th className="num">{s.table.women}</th>
                </tr>
              </thead>
              <tbody>
                {[...result.rows].sort((a, b) => b.simulated - a.simulated).map((r) => (
                  <tr key={r.code}>
                    <td>{name(r.code)}</td>
                    <td className="num">{nf.format(r.current)}</td>
                    <td className="num">{nf.format(r.simulated)}</td>
                    <td className={`num ${r.simulated - r.current < 0 ? 'bad' : ''}`}>{pp.format(r.simulated - r.current)}</td>
                    <td className="num">{nf.format(r.women)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="banner placeholder"><span>{format(s.error, { reason: result.reason })}</span></p>
      )}

      <section className="panel" aria-labelledby="freeze-h">
        <h2 id="freeze-h">{s.freezeTitle}</h2>
        <p className="small">{s.freezeIntro}</p>
        <div className="fields">
          <div>
            <label htmlFor="gh">{s.growthHigh}</label>
            <input id="gh" type="number" step={0.1} min={-2} max={5} value={growthHigh} onChange={(e) => setGrowthHigh(Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : 0)} />
          </div>
          <div>
            <label htmlFor="gl">{s.growthLow}</label>
            <input id="gl" type="number" step={0.1} min={-2} max={5} value={growthLow} onChange={(e) => setGrowthLow(Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : 0)} />
          </div>
        </div>
        <p className="small muted">{s.highGrowthDef}</p>
        {freeze && (
          <div className="table-wrap">
            <table className="fit">
              <thead><tr><th>{s.freezeTable.region}</th><th className="num">{s.freezeTable.frozen}</th><th className="num">{s.freezeTable.projected}</th><th className="num">{s.freezeTable.gap}</th></tr></thead>
              <tbody>
                {freeze.slice(0, 12).map((r) => (
                  <tr key={r.code}>
                    <td>{name(r.code)}</td>
                    <td className="num">{pf.format(r.frozen)}</td>
                    <td className="num">{pf.format(r.proj)}</td>
                    <td className="num">{pp.format(r.gap)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ShareBar
        path={permalinkPath(locale, link)}
        ogPath={`/api/og/simulation?${encodePermalink(link)}&l=${locale}`}
        block={block}
        text={simulationMessage({ method: inp.method, figures, total: result.ok ? result.total : null, women: result.ok ? result.womenSimulated : null }, m, locale)}
        m={m.share}
      />
    </>
  )
}

'use client'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { evaluateHouse, MEMBERSHIP_BASES, type HouseInput, type HouseResult, type MembershipBasis } from '@/lib/calc/amendment'
import type { House, HouseId, Position, Preset } from '@/lib/data/types'
import { pick, type Locale } from '@/lib/i18n/config'
import { format, numberFormatter, type Messages } from '@/lib/i18n/dictionary'
import { permalinkPath, encodePermalink } from '@/lib/permalink'
import type { Pins } from '@/lib/data/registry'
import type { ShareBlock } from '@/lib/share'
import { ShareBar } from '@/components/ShareBar'
import { amendmentMessage } from '@/lib/shareText'

type Inputs = Record<HouseId, HouseInput>
const PREFIX: Record<HouseId, 'ls' | 'rs'> = { lok_sabha: 'ls', rajya_sabha: 'rs' }
const FIELDS = ['sanctioned', 'vacancies', 'absent', 'abstaining', 'ayes'] as const
const PARAM: Record<(typeof FIELDS)[number], string> = { sanctioned: 's', vacancies: 'v', absent: 'ab', abstaining: 'x', ayes: 'y' }

export interface CalculatorProps {
  locale: Locale
  houses: House[]
  presets: Preset[]
  pins: Pins
  modelVersion: string
  block: ShareBlock
  m: Pick<Messages, 'calculator' | 'share' | 'status' | 'shareText' | 'simulate'>
}

export function AmendmentCalculator({ locale, houses, presets, pins, modelVersion, block, m }: CalculatorProps) {
  const c = m.calculator
  const nf = numberFormatter(locale)
  const search = useSearchParams()

  const defaults = useMemo(() => {
    const out = {} as Inputs
    for (const h of houses) out[h.id] = { sanctioned: h.sanctionedStrength, vacancies: h.vacancies, absent: 0, abstaining: 0, ayes: 0 }
    return out
  }, [houses])

  const [basis, setBasis] = useState<MembershipBasis>('sanctioned')
  const [inputs, setInputs] = useState<Inputs>(defaults)

  // Prefill from a permalink's "open tool with these inputs" link.
  useEffect(() => {
    if (!search || !search.has('ls_s')) return
    const next = structuredClone(defaults)
    for (const h of houses) {
      for (const f of FIELDS) {
        const raw = search.get(`${PREFIX[h.id]}_${PARAM[f]}`)
        if (raw !== null && /^\d{1,5}$/.test(raw)) next[h.id][f] = Number(raw)
      }
    }
    const b = search.get('basis')
    if (b && (MEMBERSHIP_BASES as readonly string[]).includes(b)) setBasis(b as MembershipBasis)
    setInputs(next)
  }, [search, defaults, houses])

  const results = Object.fromEntries(houses.map((h) => [h.id, evaluateHouse(inputs[h.id], basis)])) as Record<HouseId, HouseResult>
  const allPass = houses.every((h) => results[h.id].pass)

  const setField = (id: HouseId, f: (typeof FIELDS)[number], v: number) =>
    setInputs((prev) => ({ ...prev, [id]: { ...prev[id], [f]: Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : 0 } }))

  const permalinkInputs: Record<string, number | string> = { basis }
  for (const h of houses) for (const f of FIELDS) permalinkInputs[`${PREFIX[h.id]}_${PARAM[f]}`] = inputs[h.id][f]
  const link = { tool: 'amendment' as const, model: modelVersion, pins, inputs: permalinkInputs }
  const valid = houses.every((h) => results[h.id].valid)

  return (
    <>
      <div className="panel">
        <fieldset>
          <legend className="label-legend">{c.basis}</legend>
          <div className="seg" role="radiogroup" aria-label={c.basis}>
            {MEMBERSHIP_BASES.map((b) => (
              <label key={b}>
                <input type="radio" name="basis" value={b} checked={basis === b} onChange={() => setBasis(b)} />
                {c.bases[b]}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="small muted">{c.basisNote}</p>
      </div>

      <div className="houses">
        {houses.map((h) => (
          <HousePanel
            key={h.id}
            house={h}
            input={inputs[h.id]}
            result={results[h.id]}
            presets={presets.filter((p) => p.house === h.id)}
            locale={locale}
            nf={nf}
            m={m}
            onField={(f, v) => setField(h.id, f, v)}
            onApply={(patch) => setInputs((prev) => ({ ...prev, [h.id]: { ...prev[h.id], ...patch } }))}
          />
        ))}
      </div>

      <div className="panel" data-testid="both-verdict">
        <p className="eyebrow">{c.both}</p>
        <p className={`verdict ${allPass ? 'pass' : 'fail'}`}>{allPass ? c.bothPass : c.bothFail}</p>
        <div className="row">
          {houses.map((h) => (
            <span key={h.id} className="chip">
              <i style={{ background: results[h.id].pass ? 'var(--pass)' : 'var(--fail)' }} />
              {pick(h.name, locale)}
            </span>
          ))}
        </div>
      </div>

      <div className="panel disabled" aria-disabled="true" data-testid="ratification">
        <h2>{c.ratificationTitle} <span className="badge provisional">{c.ratificationBadge}</span></h2>
        <p className="small">{c.ratificationBody}</p>
        <button type="button" disabled>{c.ratificationTitle}</button>
      </div>

      {valid && (
        <ShareBar
          path={permalinkPath(locale, link)}
          ogPath={`/api/og/amendment?${encodePermalink(link)}&l=${locale}`}
          block={block}
          text={amendmentMessage({
            lsAyes: inputs.lok_sabha.ayes, lsMin: results.lok_sabha.minAyes, lsPass: results.lok_sabha.pass,
            rsAyes: inputs.rajya_sabha.ayes, rsMin: results.rajya_sabha.minAyes, rsPass: results.rajya_sabha.pass,
          }, m, locale)}
          m={m.share}
        />
      )}
    </>
  )
}

function HousePanel({
  house, input, result, presets, locale, nf, m, onField, onApply,
}: {
  house: House
  input: HouseInput
  result: HouseResult
  presets: Preset[]
  locale: Locale
  nf: Intl.NumberFormat
  m: CalculatorProps['m']
  onField: (f: (typeof FIELDS)[number], v: number) => void
  onApply: (patch: Partial<HouseInput>) => void
}) {
  const c = m.calculator
  const name = pick(house.name, locale)
  const id = PREFIX[house.id]
  const state = !result.valid ? 'invalid' : result.pass ? 'pass' : 'fail'
  const headline = !result.valid ? c.verdictInvalid : format(result.pass ? c.verdictPass : c.verdictFail, { house: name })

  return (
    <section className="panel" aria-labelledby={`${id}-h`} data-testid={`house-${id}`}>
      <div className="house-head">
        <h2 id={`${id}-h`}>{name}</h2>
        <span className="badge neutral">{nf.format(result.presentAndVoting)} {c.derived.presentAndVoting.toLowerCase()}</span>
      </div>
      {house.note && <p className="small muted">{pick(house.note, locale)}</p>}
      <div className="fields">
        {FIELDS.map((f) => (
          <div key={f} className={f === 'ayes' ? 'field-full ayes' : undefined}>
            <label htmlFor={`${id}-${f}`}>{c.fields[f]}</label>
            <div className="stepper">
              <button type="button" aria-label={`− ${c.fields[f]}`} onClick={() => onField(f, input[f] - 1)}>−</button>
              <input
                id={`${id}-${f}`}
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={input[f]}
                onChange={(e) => onField(f, e.target.valueAsNumber)}
              />
              <button type="button" aria-label={`+ ${c.fields[f]}`} onClick={() => onField(f, input[f] + 1)}>+</button>
            </div>
            {f === 'ayes' && (
              <input
                type="range"
                min={0}
                max={Math.max(result.presentAndVoting, 1)}
                value={Math.min(input.ayes, Math.max(result.presentAndVoting, 1))}
                aria-label={c.fields.ayes}
                onChange={(e) => onField('ayes', e.target.valueAsNumber)}
              />
            )}
          </div>
        ))}
      </div>

      <p className={`verdict ${state}`} aria-live="polite" data-testid={`verdict-${id}`}>{headline}</p>
      {result.errors.length > 0 && (
        <ul className="errors">{result.errors.map((e) => <li key={e}>{c.errors[e]}</li>)}</ul>
      )}

      <Meter label={`${c.testA} (${nf.format(result.totalMembership)})`} value={input.ayes} need={result.testA.minAyes} max={result.totalMembership} ok={result.testA.pass} nf={nf} m={c} />
      <Meter label={`${c.testB} (${nf.format(result.presentAndVoting)})`} value={input.ayes} need={result.testB.minAyes} max={result.presentAndVoting} ok={result.testB.pass} nf={nf} m={c} />

      <dl className="stats-grid">
        <div className="hl"><dt>{format(c.minAyes, { n: '' }).replace(/[:：]\s*$/, '')}</dt><dd>{nf.format(result.minAyes)}</dd></div>
        <div>
          <dt>{result.margin >= 0 ? format(c.margin, { n: '' }).replace(/[:：]\s*$/, '') : format(c.short, { n: '' }).trim()}</dt>
          <dd className={result.margin >= 0 ? 'good' : 'bad'}>{result.margin >= 0 ? '+' : ''}{nf.format(Math.abs(result.margin))}</dd>
        </div>
        <div><dt>{c.derived.sitting}</dt><dd>{nf.format(result.sitting)}</dd></div>
        <div><dt>{c.derived.noes}</dt><dd>{nf.format(result.noes)}</dd></div>
      </dl>
      {result.valid && !result.achievable && <p className="small bad-text">{c.unachievable}</p>}

      {presets.map((p) => <PresetPanel key={p.id} preset={p} locale={locale} nf={nf} m={m} onApply={onApply} sanctioned={input.sanctioned} vacancies={input.vacancies} />)}
    </section>
  )
}

function Meter({ label, value, need, max, ok, nf, m }: { label: string; value: number; need: number; max: number; ok: boolean; nf: Intl.NumberFormat; m: Messages['calculator'] }) {
  const pct = (v: number) => Math.max(0, Math.min(100, max > 0 ? (100 * v) / max : 0))
  return (
    <div className="meter">
      <div className="meter-top">
        <span>{label}</span>
        <strong className={ok ? 'good' : 'bad'}>{ok ? m.pass : m.fail}</strong>
      </div>
      <div className="track" role="img" aria-label={`${nf.format(value)} / ${nf.format(need)}`}>
        <div className={`fill ${ok ? 'ok' : 'no'}`} style={{ width: `${pct(value)}%` }} />
        <div className="mark" style={{ left: `calc(${pct(need)}% - 1px)` }} />
      </div>
      <div className="meter-foot">
        <span>{m.fields.ayes}: {nf.format(value)}</span>
        <span>{format(m.needed, { n: nf.format(need) })}</span>
      </div>
    </div>
  )
}

type UnknownAs = 'absent' | 'abstain' | 'oppose'

function PresetPanel({
  preset, locale, nf, m, onApply, sanctioned, vacancies,
}: {
  preset: Preset
  locale: Locale
  nf: Intl.NumberFormat
  m: CalculatorProps['m']
  onApply: (patch: Partial<HouseInput>) => void
  sanctioned: number
  vacancies: number
}) {
  const c = m.calculator
  const [positions, setPositions] = useState<Record<string, Position>>(() => Object.fromEntries(preset.blocs.map((b) => [b.id, b.position])))
  const [unknownAs, setUnknownAs] = useState<UnknownAs>('absent')
  const complete = preset.blocs.every((b) => b.members !== null)

  function apply() {
    let ayes = 0, abstaining = 0, absent = 0, listed = 0
    for (const b of preset.blocs) {
      const n = b.members ?? 0
      listed += n
      const pos = positions[b.id] === 'unknown' ? unknownAs : positions[b.id]
      if (pos === 'support') ayes += n
      else if (pos === 'abstain') abstaining += n
      else if (pos === 'absent') absent += n
    }
    // Seats not covered by any bloc (e.g. vacancies already entered) count as absent.
    absent += Math.max(0, sanctioned - vacancies - listed)
    onApply({ ayes, abstaining, absent })
  }

  return (
    <details className="preset">
      <summary>{c.presets}: {pick(preset.name, locale)}</summary>
      <p className="small muted">{c.presetsIntro}</p>
      <p className="small"><span className="badge placeholder">{m.status.placeholder}</span> {c.presetPlaceholder}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{c.bloc}</th><th className="num">{c.members}</th><th>{c.position}</th></tr></thead>
          <tbody>
            {preset.blocs.map((b) => (
              <tr key={b.id}>
                <td>{pick(b.name, locale)}</td>
                <td className="num">{b.members === null ? c.membersPending : nf.format(b.members)}</td>
                <td>
                  <select aria-label={`${c.position}: ${pick(b.name, locale)}`} value={positions[b.id]} onChange={(e) => setPositions((p) => ({ ...p, [b.id]: e.target.value as Position }))}>
                    {(['support', 'oppose', 'abstain', 'unknown'] as const).map((p) => <option key={p} value={p}>{c.positions[p]}</option>)}
                  </select>
                  <div className="small">
                    {b.basis === 'confirmed' && b.citation ? (
                      <span className="badge verified">{c.confirmed}</span>
                    ) : (
                      <span className="badge provisional">{c.assumed}</span>
                    )}
                    {b.citation?.url && <> <a href={b.citation.url} rel="noopener noreferrer">{b.citation.name}</a></>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {complete ? (
        <div className="row" style={{ marginTop: '0.6rem' }}>
          <label className="inline">
            {c.unknownAs}{' '}
            <select value={unknownAs} onChange={(e) => setUnknownAs(e.target.value as UnknownAs)}>
              <option value="absent">{c.fields.absent}</option>
              <option value="abstain">{c.positions.abstain}</option>
              <option value="oppose">{c.positions.oppose}</option>
            </select>
          </label>
          <button type="button" className="primary" onClick={apply}>{c.presetApply}</button>
        </div>
      ) : (
        <p className="small muted">{c.presetIncomplete}</p>
      )}
    </details>
  )
}

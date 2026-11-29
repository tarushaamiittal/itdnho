'use client'
import { useEffect, useRef, useState } from 'react'
import type { Messages } from '@/lib/i18n/dictionary'
import type { StateResult } from '@/lib/impact'

type Row = StateResult & { name: string }
type Phase = 'idle' | 'told' | 'truth' | 'done'

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * "Check my State": the seats go up (what you're told), the share of
 * Parliament doesn't (what actually happens), then four plain effects.
 */
export function StateChecker({ rows, m, intlTag, defaultCode = 'UP' }: { rows: Row[]; m: Messages['home']['check']; intlTag: string; defaultCode?: string }) {
  const [code, setCode] = useState(defaultCode)
  const [shown, setShown] = useState<Row | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [count, setCount] = useState(0)
  const [copied, setCopied] = useState(false)
  const [url, setUrl] = useState('')
  const busy = useRef(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const selRef = useRef<HTMLSelectElement>(null)
  const nf = new Intl.NumberFormat(intlTag, { maximumFractionDigits: 0 })
  const pct = (n: number) => `${n.toFixed(1)}%`

  useEffect(() => {
    setUrl(window.location.href.split('#')[0] + '#check')
    try {
      const last = localStorage.getItem('rl-state')
      if (last && rows.some((r) => r.code === last)) setCode(last)
    } catch { /* storage blocked */ }
  }, [rows])

  async function run() {
    if (busy.current) return
    busy.current = true
    const r = rows.find((x) => x.code === code)
    if (!r) { busy.current = false; return }
    try { localStorage.setItem('rl-state', code) } catch { /* storage blocked */ }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setShown(r)
    setPhase('told')
    setCount(r.now)
    setCopied(false)
    requestAnimationFrame(() => stageRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }))
    if (!reduce) {
      await wait(450)
      const step = Math.max(12, Math.min(90, 1400 / Math.max(1, r.added)))
      for (let i = 1; i <= r.added; i++) { setCount(r.now + i); await wait(step) }
      await wait(700)
    } else setCount(r.after)
    setPhase('truth')
    await wait(reduce ? 0 : 1500)
    setPhase('done')
    busy.current = false
  }

  const v = shown && { state: shown.name, added: shown.added, now: shown.shareNow.toFixed(1), after: shown.shareAfter.toFixed(1), crore: nf.format(shown.costCrore) }
  const shareText = v ? `${fill(m.share, v)} ${url}` : ''
  const scale = shown ? 100 / Math.max(20, shown.shareNow, shown.shareAfter) : 1

  async function copy() {
    try { await navigator.clipboard.writeText(shareText); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { window.prompt(m.copy, shareText) }
  }

  return (
    <div className="checker">
      <div className="pick">
        <label className="sr-only" htmlFor="state-pick">{m.label}</label>
        <select id="state-pick" ref={selRef} value={code} onChange={(e) => setCode(e.target.value)}>
          {[...rows].sort((a, b) => a.name.localeCompare(b.name, intlTag)).map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
        </select>
        <button className="go" type="button" onClick={run} data-testid="check-go">{m.go}</button>
      </div>

      {shown && v && (
        <div className="stage" ref={stageRef} aria-live="polite" data-testid="check-stage">
          <div className="told">
            <p className="label">{m.told}</p>
            <p className="big">{shown.added === 1 ? fill(m.toldLine1, v) : fill(m.toldLine, v)}</p>
            <div className="seats-dots" aria-hidden="true">
              {Array.from({ length: count }, (_, i) => <i key={i} className={i >= shown.now ? 'new' : undefined} />)}
            </div>
            <p className="counter">{fill(m.seats, { n: count })}</p>
          </div>
          {phase !== 'told' && (
            <div className="truth">
              <p className="label">{m.truth}</p>
              <p className="big">{fill(m.truthLine, v)}</p>
              <div className="share-bars" aria-hidden="true">
                <div className="sbar"><span>{m.today}</span><div className="track"><div className="fill" style={{ width: `${shown.shareNow * scale}%` }} /></div><span>{pct(shown.shareNow)}</span></div>
                <div className="sbar"><span>{m.after}</span><div className="track"><div className="fill" style={{ width: `${shown.shareAfter * scale}%` }} /></div><span>{pct(shown.shareAfter)}</span></div>
              </div>
              {phase === 'done' && (
                <>
                  <p className="stamp">{m.stamp}</p>
                  <ul className="facts">
                    <li>{m.fact1}</li>
                    <li>{fill(m.fact2, v)}</li>
                    <li>{m.fact3} <a href="#lines">{m.fact3Link}</a></li>
                    <li>{fill(m.fact4, v)}</li>
                  </ul>
                </>
              )}
            </div>
          )}
          {phase === 'done' && (
            <div className="row">
              <a className="button share-wa" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">{m.whatsapp}</a>
              <button className="button" type="button" onClick={copy}>{copied ? m.copied : m.copy}</button>
              <button className="button" type="button" onClick={() => { selRef.current?.focus(); selRef.current?.scrollIntoView({ block: 'center' }) }}>{m.again}</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

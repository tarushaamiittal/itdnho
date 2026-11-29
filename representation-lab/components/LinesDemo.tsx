'use client'
import { useState } from 'react'
import type { Messages } from '@/lib/i18n/dictionary'

/** Five areas, each [blue, orange] neighbourhoods. Same 30 Blue and 20 Orange either way. */
export const FAIR: [number, number][] = [[8, 2], [8, 2], [8, 2], [3, 7], [3, 7]]
export const THEIRS: [number, number][] = [[10, 0], [10, 0], [4, 6], [3, 7], [3, 7]]
const COLW = 20
const BOXW = 17

function layout(spec: [number, number][]) {
  const pos = { b: [] as [number, number][], o: [] as [number, number][] }
  spec.forEach(([nb, no], i) => {
    const cells: [number, number][] = []
    for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) cells.push([i * COLW + 6.1 + k * 7.8, 6 + r * 15])
    for (let j = 0; j < nb; j++) pos.b.push(cells[j])
    for (let j = 0; j < no; j++) pos.o.push(cells[nb + j])
  })
  return pos
}

/** Gerrymandering in one button: nobody changes their vote, only the lines move. */
export function LinesDemo({ m }: { m: Messages['home']['check'] }) {
  const [theirs, setTheirs] = useState(false)
  const spec = theirs ? THEIRS : FAIR
  const p = layout(spec)
  const wins = spec.map(([nb, no]) => nb > no)
  const blue = wins.filter(Boolean).length
  return (
    <div className="checker">
      <p>{m.linesIntro}</p>
      <div className="gm" aria-hidden="true">
        {spec.map((_, i) => (
          <div key={`${theirs}-${i}`} className="box" style={{ left: `${i * COLW + 1.5}%`, width: `${BOXW}%`, top: 0, height: '77%' }}>
            <span className={`win ${wins[i] ? 'b' : 'o'}`}>{wins[i] ? m.blue : m.orange}</span>
          </div>
        ))}
        {p.b.map(([x, y], i) => <i key={`b${i}`} className="dot b" style={{ left: `${x}%`, top: `${y}%` }} />)}
        {p.o.map(([x, y], i) => <i key={`o${i}`} className="dot o" style={{ left: `${x}%`, top: `${y}%` }} />)}
      </div>
      <p className={`big ${theirs ? 'gm-o' : 'gm-b'}`} aria-live="polite" data-testid="lines-result">
        {theirs ? m.linesTheirs.replace('{n}', String(5 - blue)) : m.linesFair.replace('{n}', String(blue))}
      </p>
      <button className="go" type="button" onClick={() => setTheirs((t) => !t)} data-testid="lines-go">{theirs ? m.linesBack : m.linesGo}</button>
      <p className="small muted">{m.linesNote}</p>
    </div>
  )
}

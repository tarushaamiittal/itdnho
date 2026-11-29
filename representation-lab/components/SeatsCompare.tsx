import { hemicycle, BAND_COLOURS } from '@/lib/hemicycle'

const NOW = hemicycle(543, 10)
const PROPOSED = hemicycle(850, 13)

/** 543 today vs up to 850 proposed, as two small seat charts. Server-rendered SVG. */
export function SeatsCompare({ nowLabel, proposedLabel }: { nowLabel: string; proposedLabel: string }) {
  return (
    <div className="seats-compare" aria-hidden="true">
      {[{ seats: NOW, n: 543, label: nowLabel }, { seats: PROPOSED, n: 850, label: proposedLabel }].map((c) => (
        <figure key={c.n}>
          <svg viewBox="-10 -10 620 320" className="seats-svg">
            {c.seats.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={BAND_COLOURS[s.band]} />)}
            <text x="300" y="285" textAnchor="middle" className="seats-n">{c.n}</text>
          </svg>
          <figcaption>{c.label}</figcaption>
        </figure>
      ))}
    </div>
  )
}

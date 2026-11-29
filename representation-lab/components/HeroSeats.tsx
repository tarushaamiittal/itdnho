import { hemicycle, BAND_COLOURS } from '@/lib/hemicycle'

const NOW = hemicycle(543, 10)
const NEW = hemicycle(850, 13)

/** The one picture that explains the bill: 543 seats today, up to 850 proposed. */
export function HeroSeats({ unit }: { unit: string }) {
  const arc = (seats: typeof NOW) => (
    <svg viewBox="-10 -10 620 320" className="hs-svg" aria-hidden="true">
      {seats.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={BAND_COLOURS[s.band]} />)}
    </svg>
  )
  return (
    <div className="hs" role="img" aria-label={`543 → 850 ${unit}`}>
      <div className="hs-col">
        {arc(NOW)}
        <span className="hs-n">543</span>
      </div>
      <span className="hs-arrow" aria-hidden="true">→</span>
      <div className="hs-col big">
        {arc(NEW)}
        <span className="hs-n">850</span>
      </div>
      <span className="hs-unit">{unit}</span>
    </div>
  )
}

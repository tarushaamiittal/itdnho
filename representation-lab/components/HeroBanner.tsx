import Link from 'next/link'
import { hemicycle, BAND_COLOURS } from '@/lib/hemicycle'

const SEATS = hemicycle(543, 10)

/** Home banner: original artwork, a 543-seat hemicycle in the tricolour. Server-rendered SVG, no JS. */
export function HeroBanner({
  eyebrow, title, body, cta, ctaHref, alt, legend,
}: {
  eyebrow: string; title: string; body: string; cta: string; ctaHref: string; alt: string; legend: string
}) {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-inner">
        <p className="eyebrow">{eyebrow}</p>
        <h1 id="hero-h">{title}</h1>
        <p>{body}</p>
        <p><Link className="button primary" href={ctaHref}>{cta}</Link></p>
      </div>
      <div className="hero-figure">
        <svg className="hero-art" viewBox="-10 -10 620 320" role="img" aria-label={alt}>
          {SEATS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={BAND_COLOURS[s.band]} />
          ))}
          <text x="300" y="285" textAnchor="middle" fill="#ffffff" fontSize="46" fontWeight="700" fontFamily="system-ui, sans-serif">543</text>
        </svg>
        <p className="hero-legend">{legend}</p>
      </div>
    </section>
  )
}

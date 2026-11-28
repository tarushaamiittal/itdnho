/**
 * Seat positions for a decorative parliament-style hemicycle (no data meaning
 * beyond the seat count). Used by the home banner and the default share image.
 */
export interface Seat { x: number; y: number; r: number; band: 0 | 1 | 2 }

export function hemicycle(seats: number, rows: number, inner = 0.38, width = 600): Seat[] {
  const R = width / 2
  const radii = Array.from({ length: rows }, (_, i) => R * (inner + ((1 - inner) * (i + 0.5)) / rows))
  const total = radii.reduce((a, b) => a + b, 0)
  const perRow = radii.map((r) => Math.floor((seats * r) / total))
  let rest = seats - perRow.reduce((a, b) => a + b, 0)
  for (let i = rows - 1; rest > 0; i = (i - 1 + rows) % rows, rest--) perRow[i]++
  const dot = ((1 - inner) * R) / rows * 0.36
  const all: { x: number; y: number; a: number }[] = []
  radii.forEach((r, i) => {
    const n = perRow[i]
    for (let k = 0; k < n; k++) {
      const a = Math.PI - (Math.PI * (k + 0.5)) / n
      all.push({ x: R + r * Math.cos(a), y: R - r * Math.sin(a), a })
    }
  })
  // Colour by angle: left third saffron, middle white, right third green.
  all.sort((p, q) => q.a - p.a)
  return all.map((p, i) => ({
    x: Math.round(p.x * 10) / 10,
    y: Math.round(p.y * 10) / 10,
    r: Math.round(dot * 10) / 10,
    band: (i < seats / 3 ? 0 : i < (2 * seats) / 3 ? 1 : 2) as 0 | 1 | 2,
  }))
}

export const BAND_COLOURS = ['#FF9933', '#FFFFFF', '#2FA83A'] as const

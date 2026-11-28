/**
 * Default link-preview image (WhatsApp, X, etc.) for every page: the
 * tricolour hemicycle banner. Static, no data claims beyond "543 seats".
 */
import { ImageResponse } from 'next/og'
import { hemicycle, BAND_COLOURS } from '@/lib/hemicycle'
import { LOCALES } from '@/lib/i18n/config'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Representation Lab'
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

const SEATS = hemicycle(543, 10)

export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), 'public/brand/iyc-logo.png'))
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0a1f4d', color: '#fff' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <div style={{ height: 12, background: '#FF9933', display: 'flex' }} />
          <div style={{ height: 12, background: '#FFFFFF', display: 'flex' }} />
          <div style={{ height: 12, background: '#138808', display: 'flex' }} />
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', padding: '0 56px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 540 }}>
            <span style={{ fontSize: 26, color: '#FF9933', letterSpacing: 2 }}>DELIMITATION, EXPLAINED</span>
            <span style={{ fontSize: 64, lineHeight: 1.1, margin: '14px 0 18px' }}>Representation Lab</span>
            <span style={{ fontSize: 30, color: '#c9d3ee', lineHeight: 1.3 }}>Who gets how many seats, and what it takes to change that.</span>
            <div style={{ display: 'flex', alignItems: 'center', marginTop: 28 }}>
              <img src={logoSrc} width={72} height={72} alt="" style={{ borderRadius: 10, background: '#fff', marginRight: 16 }} />
              <span style={{ fontSize: 22, color: '#ffd7a8' }}>Built for the Indian Youth Congress (IYC)</span>
            </div>
          </div>
          <svg width="560" height="300" viewBox="-10 -10 620 320">
            {SEATS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={BAND_COLOURS[s.band]} />)}
          </svg>
        </div>
      </div>
    ),
    size,
  )
}

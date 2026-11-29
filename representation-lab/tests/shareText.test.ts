import { describe, expect, it } from 'vitest'
import { amendmentMessage, representationMessage, shareLinks, simulationMessage } from '@/lib/shareText'
import { getMessages } from '@/lib/i18n/dictionary'

const en = getMessages('en')
const hi = getMessages('hi')

describe('share messages', () => {
  it('amendment message states both Houses and the thresholds', () => {
    const t = amendmentMessage({ lsAyes: 362, lsMin: 362, lsPass: true, rsAyes: 163, rsMin: 164, rsPass: false }, en, 'en')
    expect(t).toContain('362 ayes the bill passes in the Lok Sabha')
    expect(t).toContain('163 ayes it fails in the Rajya Sabha (needs 164)')
    expect(amendmentMessage({ lsAyes: 362, lsMin: 362, lsPass: true, rsAyes: 163, rsMin: 164, rsPass: false }, hi, 'hi')).toContain('लोकसभा')
  })

  it('representation message includes figures and the source only when allowed', () => {
    const base = { metric: 'populationPerMP' as const, a: 'Uttar Pradesh', b: 'Kerala', va: 2497650, vb: 1670300 }
    const withFigures = representationMessage({ ...base, figures: true }, en, 'en')
    expect(withFigures).toContain('24,97,650')
    expect(withFigures).toContain('Source: Census 2011')
    expect(withFigures).toContain('1.50×')
    const noFigures = representationMessage({ ...base, figures: false }, en, 'en')
    expect(noFigures).toBe(en.shareText.representationGeneric)
    expect(noFigures).not.toMatch(/\d/)
    expect(representationMessage({ ...base, metric: 'electorsPerMP', figures: true }, en, 'en')).toContain('Election Commission of India')
    expect(representationMessage({ ...base, va: null, figures: true }, en, 'en')).toBe(en.shareText.representationGeneric)
  })

  it('simulation message is always marked hypothetical', () => {
    expect(simulationMessage({ method: 'uniform', total: 824, women: 275, figures: true }, en, 'en')).toMatch(/^Hypothetical/)
    expect(simulationMessage({ method: 'uniform', total: 824, women: 275, figures: false }, en, 'en')).toMatch(/hypothetical/)
    expect(simulationMessage({ method: 'uniform', total: 824, women: 275, figures: true }, hi, 'hi')).toMatch(/^काल्पनिक/)
  })

  it('share links encode text and URL', () => {
    const l = shareLinks('A & B: 1×', 'https://example.org/en/p/amendment?m=1.0.0&d=houses%3A2026.11.0')
    expect(l.whatsapp).toBe('https://wa.me/?text=' + encodeURIComponent('A & B: 1× https://example.org/en/p/amendment?m=1.0.0&d=houses%3A2026.11.0'))
    expect(l.x).toContain('&url=https%3A%2F%2Fexample.org')
    expect(l.facebook).not.toContain('text=')
  })
})

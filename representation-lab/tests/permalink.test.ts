import { describe, expect, it } from 'vitest'
import { decodePermalink, encodePermalink } from '@/lib/permalink'
import { currentPins } from '@/lib/data/registry'
import { TOOLS, defaultInputs } from '@/lib/tools'
import { canShare, shareBlock } from '@/lib/share'

describe('permalinks', () => {
  it('round-trips every tool', () => {
    for (const tool of Object.keys(TOOLS) as (keyof typeof TOOLS)[]) {
      const p = { tool, model: TOOLS[tool].currentModel, pins: currentPins(TOOLS[tool].datasets), inputs: defaultInputs(tool) }
      const qs = encodePermalink(p)
      const back = decodePermalink(tool, new URLSearchParams(qs))
      expect(back).toEqual({ ok: true, value: p })
    }
  })

  it('rejects unknown versions, free text and out-of-range input', () => {
    const good = new URLSearchParams(
      encodePermalink({ tool: 'amendment', model: '1.0.0', pins: currentPins(['houses']), inputs: defaultInputs('amendment') }),
    )
    const bad = (k: string, v: string) => {
      const q = new URLSearchParams(good)
      q.set(k, v)
      return decodePermalink('amendment', q)
    }
    expect(bad('m', '9.9.9')).toEqual({ ok: false, error: 'unknown_model' })
    expect(bad('d', 'houses:1999.1.0')).toEqual({ ok: false, error: 'bad_pins' })
    expect(bad('ls_y', 'hello')).toEqual({ ok: false, error: 'bad_input' })
    expect(bad('ls_y', '99999')).toEqual({ ok: false, error: 'bad_input' })
    expect(bad('basis', 'whatever')).toEqual({ ok: false, error: 'bad_input' })
  })
})

describe('share gate', () => {
  it('blocks provisional and placeholder inputs', () => {
    expect(shareBlock([{ status: 'verified', placeholder: false }])).toBeNull()
    expect(shareBlock([{ status: 'hypothetical', placeholder: false }])).toBeNull()
    expect(shareBlock([{ status: 'verified', placeholder: false }, { status: 'provisional', placeholder: false }])).toBe('provisional')
    expect(shareBlock([{ status: 'provisional', placeholder: true }])).toBe('placeholder')
    expect(canShare([])).toBe(true)
  })
})

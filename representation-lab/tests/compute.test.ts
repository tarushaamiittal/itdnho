import { describe, expect, it } from 'vitest'
import { computePermalink } from '@/lib/compute'
import { currentPins } from '@/lib/data/registry'
import { TOOLS, defaultInputs } from '@/lib/tools'

describe('computePermalink', () => {
  it('reproduces an amendment result from pinned versions', async () => {
    const inputs = { ...defaultInputs('amendment'), ls_y: 362, rs_y: 163 }
    const r = await computePermalink({ tool: 'amendment', model: '1.0.0', pins: currentPins(['houses']), inputs })
    expect(r.computed.tool).toBe('amendment')
    if (r.computed.tool !== 'amendment') return
    expect(r.computed.lokSabha.pass).toBe(true)
    expect(r.computed.rajyaSabha.pass).toBe(false)
    expect(r.outdatedDatasets).toEqual([])
    expect(r.outdatedModel).toBe(false)
  })

  it('computes representation and simulation', async () => {
    const rep = await computePermalink({ tool: 'representation', model: '1.0.0', pins: currentPins(TOOLS.representation.datasets), inputs: defaultInputs('representation') })
    if (rep.computed.tool !== 'representation') throw new Error()
    expect(rep.computed.ratio).toBeGreaterThan(0)
    const sim = await computePermalink({ tool: 'simulation', model: '1.0.0', pins: currentPins(TOOLS.simulation.datasets), inputs: defaultInputs('simulation') })
    if (sim.computed.tool !== 'simulation' || !sim.computed.result.ok) throw new Error()
    // Uniform 50% with half-up rounding on the current 543.
    expect(sim.computed.result.total).toBeGreaterThanOrEqual(815)
  })
})

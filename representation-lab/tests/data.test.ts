import { describe, expect, it } from 'vitest'
import { listDataFiles, readRegistry } from '@/scripts/data-files'
import { validateDataset } from '@/lib/data/zod'
import { CATALOG } from '@/lib/data/catalog.generated'

const files = listDataFiles()
const registry = readRegistry()

describe('datasets', () => {
  for (const f of files) {
    it(`${f.id}@${f.version} matches its schema`, () => {
      expect(validateDataset(f.id, f.json)).toEqual([])
    })
    it(`${f.id}@${f.version} is registered and unchanged since publication`, () => {
      expect(registry.datasets[f.id]?.versions[f.version]?.sha256).toBe(f.sha256)
      expect(CATALOG[`${f.id}@${f.version}`]).toBeTypeOf('function')
    })
  }

  it('registry has no entries without files', () => {
    const onDisk = new Set(files.map((f) => `${f.id}@${f.version}`))
    for (const [id, d] of Object.entries(registry.datasets)) {
      for (const v of Object.keys(d.versions)) expect(onDisk.has(`${id}@${v}`)).toBe(true)
    }
  })

  it('region-keyed datasets cover exactly the regions list', () => {
    const regions = files.find((f) => f.id === 'regions')!.json as { data: { code: string }[] }
    const codes = regions.data.map((r) => r.code).sort()
    for (const id of ['ls-seats', 'population-2011', 'population-1971', 'electors-2024', 'projection-2051']) {
      const f = files.find((x) => x.id === id)!.json as { data: { code: string }[] }
      expect(f.data.map((r) => r.code).sort()).toEqual(codes)
    }
  })

  it('current Lok Sabha allocation sums to the house strength', () => {
    const seats = files.find((f) => f.id === 'ls-seats')!.json as { data: { value: number }[] }
    const houses = files.find((f) => f.id === 'houses')!.json as { data: { id: string; sanctionedStrength: number }[] }
    const ls = houses.data.find((h) => h.id === 'lok_sabha')!
    expect(seats.data.reduce((a, r) => a + r.value, 0)).toBe(ls.sanctionedStrength)
  })
})

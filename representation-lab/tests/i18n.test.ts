import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { LOCALES } from '@/lib/i18n/config'

function keys(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null) return [prefix]
  return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
}
const load = (l: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'messages', `${l}.json`), 'utf8'))
const en = load('en')
const enKeys = keys(en).filter((k) => !k.startsWith('_meta')).sort()

describe('translations', () => {
  for (const locale of LOCALES) {
    it(`${locale} has every key in en.json and no extras`, () => {
      const lk = keys(load(locale)).filter((k) => !k.startsWith('_meta')).sort()
      expect(lk).toEqual(enKeys)
    })
    it(`${locale} keeps the same {placeholders}`, () => {
      const msgs = load(locale)
      const get = (o: unknown, k: string) => k.split('.').reduce((a: any, p) => a?.[p], o) as string
      for (const k of enKeys) {
        const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort()
        expect(ph(get(msgs, k)), k).toEqual(ph(get(en, k)))
      }
    })
  }
})

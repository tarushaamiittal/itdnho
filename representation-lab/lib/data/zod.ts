/**
 * Runtime schemas for datasets. Used only by tests and scripts/validate-data.ts;
 * never imported by app code, so Zod is not shipped to the browser.
 */
import { z } from 'zod'

const isoDate = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'YYYY, YYYY-MM or YYYY-MM-DD')
const localized = z.object({ en: z.string().min(1), hi: z.string().min(1) }).catchall(z.string())
const source = z.object({ name: z.string().min(1), url: z.string().url().optional(), citation: z.string().min(1) })
const status = z.enum(['verified', 'provisional', 'hypothetical'])

export const provenanceSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: localized,
    version: z.string().regex(/^\d{4}\.\d{1,2}\.\d+$/, 'calendar version YYYY.MM.N'),
    status,
    sources: z.array(source).min(1),
    publishedDate: isoDate.nullable(),
    retrievedDate: isoDate.nullable(),
    placeholder: z.boolean(),
    notes: localized.optional(),
  })
  .superRefine((m, ctx) => {
    if (m.placeholder && m.status !== 'provisional') {
      ctx.addIssue({ code: 'custom', message: 'placeholder data must be provisional' })
    }
    if (!m.placeholder && (m.publishedDate === null || m.retrievedDate === null)) {
      ctx.addIssue({ code: 'custom', message: 'non-placeholder data needs publishedDate and retrievedDate' })
    }
    if (m.status === 'verified' && m.sources.every((s) => !s.url)) {
      ctx.addIssue({ code: 'custom', message: 'verified data needs at least one source URL' })
    }
  })

const regionValues = z.array(
  z.object({ code: z.string().min(2), value: z.number().int().nonnegative().nullable(), note: localized.optional() }),
)

const position = z.enum(['support', 'oppose', 'abstain', 'unknown'])
const bloc = z
  .object({
    id: z.string(),
    name: localized,
    members: z.number().int().nonnegative().nullable(),
    position,
    basis: z.enum(['confirmed', 'assumed']),
    citation: source.optional(),
  })
  .refine((b) => b.basis !== 'confirmed' || !!b.citation, 'confirmed positions need a citation')

const house = z.enum(['lok_sabha', 'rajya_sabha'])

export const payloadSchemas: Record<string, z.ZodTypeAny> = {
  regions: z.array(z.object({ code: z.string().min(2), name: localized, kind: z.enum(['state', 'ut']) })),
  'ls-seats': regionValues,
  'population-2011': regionValues,
  'population-1971': regionValues,
  'electors-2024': regionValues,
  'projection-2051': regionValues,
  houses: z.array(
    z.object({
      id: house,
      name: localized,
      sanctionedStrength: z.number().int().positive(),
      vacancies: z.number().int().nonnegative(),
      note: localized.optional(),
    }),
  ),
  presets: z.array(z.object({ id: z.string(), house, name: localized, blocs: z.array(bloc) })),
  timeline: z.array(
    z.object({ id: z.string(), date: isoDate, title: localized, description: localized, status, citations: z.array(source) }),
  ),
  documents: z.array(
    z.object({
      id: z.string(),
      title: localized,
      kind: z.enum(['bill', 'act', 'report', 'order', 'other']),
      date: isoDate.nullable(),
      availability: z.enum(['available', 'not_yet_available', 'not_yet_checked']),
      source: source.optional(),
    }),
  ),
  positions: z.array(
    z.object({
      id: z.string(),
      actor: z.object({ kind: z.enum(['party', 'mp']), name: localized, party: z.string().optional() }),
      stance: z.enum(['support', 'oppose', 'abstain']),
      summary: localized,
      date: isoDate,
      citation: source,
    }),
  ),
  divisions: z.array(
    z.object({
      id: z.string(),
      date: isoDate,
      house,
      motion: localized,
      ayes: z.number().int().nonnegative(),
      noes: z.number().int().nonnegative(),
      abstentions: z.number().int().nonnegative().nullable(),
      result: z.enum(['carried', 'negatived']),
      citation: source,
    }),
  ),
  'bill-comparison': z.object({
    bills: z.object({ april: localized, november: localized }),
    rows: z.array(
      z.object({
        key: z.string(),
        label: localized,
        april: z.object({ text: localized, citation: source }).nullable(),
        november: z.object({ text: localized, citation: source }).nullable(),
      }),
    ),
  }),
}

export function validateDataset(id: string, json: unknown): string[] {
  const errors: string[] = []
  const obj = json as { meta?: unknown; data?: unknown }
  const meta = provenanceSchema.safeParse(obj?.meta)
  if (!meta.success) errors.push(...meta.error.issues.map((i) => `meta.${i.path.join('.')}: ${i.message}`))
  else if (meta.data.id !== id) errors.push(`meta.id ${meta.data.id} does not match directory ${id}`)
  const schema = payloadSchemas[id]
  if (!schema) errors.push(`no payload schema registered for ${id}`)
  else {
    const data = schema.safeParse(obj?.data)
    if (!data.success) errors.push(...data.error.issues.map((i) => `data.${i.path.join('.')}: ${i.message}`))
  }
  return errors
}

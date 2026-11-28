import { hasVersion, type DatasetId, type Pins } from '@/lib/data/registry'
import { TOOLS, type InputSpec, type ToolId, type ToolInputs } from '@/lib/tools'

export interface Permalink {
  tool: ToolId
  model: string
  pins: Pins
  inputs: ToolInputs
}

/** Query string: m=<model>&d=<id>:<ver>,…&<input>=<value>… (stable key order). */
export function encodePermalink(p: Permalink): string {
  const q = new URLSearchParams()
  q.set('m', p.model)
  q.set('d', Object.entries(p.pins).sort(([a], [b]) => a.localeCompare(b)).map(([id, v]) => `${id}:${v}`).join(','))
  for (const key of Object.keys(TOOLS[p.tool].inputs)) {
    if (key in p.inputs) q.set(key, String(p.inputs[key]))
  }
  return q.toString()
}

export function permalinkPath(locale: string, p: Permalink): string {
  return `/${locale}/p/${p.tool}?${encodePermalink(p)}`
}

export type DecodeError = 'unknown_model' | 'bad_pins' | 'bad_input'

function parseInput(spec: InputSpec, raw: string | null): number | string | undefined {
  if (raw === null) return spec.default
  if (spec.kind === 'int') {
    if (!/^\d{1,6}$/.test(raw)) return undefined
    const n = Number(raw)
    return n >= spec.min && n <= spec.max ? n : undefined
  }
  if (spec.kind === 'enum') return spec.values.includes(raw) ? raw : undefined
  return /^[A-Z]{2}$/.test(raw) ? raw : undefined
}

export function decodePermalink(
  tool: ToolId,
  params: URLSearchParams,
): { ok: true; value: Permalink } | { ok: false; error: DecodeError } {
  const spec = TOOLS[tool]
  const model = params.get('m') ?? ''
  if (!(model in spec.models)) return { ok: false, error: 'unknown_model' }

  const pins: Pins = {}
  for (const part of (params.get('d') ?? '').split(',').filter(Boolean)) {
    const [id, v] = part.split(':')
    if (!id || !v || !hasVersion(id, v)) return { ok: false, error: 'bad_pins' }
    pins[id as DatasetId] = v
  }
  if (!spec.datasets.every((id) => pins[id])) return { ok: false, error: 'bad_pins' }

  const inputs: ToolInputs = {}
  for (const [key, s] of Object.entries(spec.inputs)) {
    const v = parseInput(s, params.get(key))
    if (v === undefined) return { ok: false, error: 'bad_input' }
    inputs[key] = v
  }
  return { ok: true, value: { tool, model, pins, inputs } }
}

import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

export const ROOT = path.resolve(__dirname, '..')
export const DATASETS_DIR = path.join(ROOT, 'data/datasets')
export const REGISTRY_PATH = path.join(ROOT, 'data/registry.json')
export const CATALOG_PATH = path.join(ROOT, 'lib/data/catalog.generated.ts')

export interface DataFile { id: string; version: string; file: string; sha256: string; json: unknown }

export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i]
  return 0
}

export function listDataFiles(): DataFile[] {
  const out: DataFile[] = []
  for (const id of fs.readdirSync(DATASETS_DIR).sort()) {
    const dir = path.join(DATASETS_DIR, id)
    if (!fs.statSync(dir).isDirectory()) continue
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
      const file = path.join(dir, f)
      const buf = fs.readFileSync(file)
      out.push({
        id,
        version: f.replace(/\.json$/, ''),
        file,
        sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        json: JSON.parse(buf.toString('utf8')),
      })
    }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id) || compareVersions(a.version, b.version))
}

export interface Registry {
  datasets: Record<string, { current: string; versions: Record<string, { sha256: string; status: string; placeholder: boolean }> }>
}

export function readRegistry(): Registry {
  return JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'))
}

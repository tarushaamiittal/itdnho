import { listDataFiles, readRegistry } from './data-files'
import { validateDataset } from '../lib/data/zod'

let failures = 0
const registry = readRegistry()
for (const f of listDataFiles()) {
  const errors = validateDataset(f.id, f.json)
  const reg = registry.datasets[f.id]?.versions[f.version]
  if (!reg) errors.push('not registered: run npm run hash-data')
  else if (reg.sha256 !== f.sha256) errors.push('hash mismatch: published versions are immutable; add a new version')
  if (errors.length) {
    failures++
    console.error(`✗ ${f.id}@${f.version}\n  ${errors.join('\n  ')}`)
  } else console.log(`✓ ${f.id}@${f.version}`)
}
process.exit(failures ? 1 : 0)

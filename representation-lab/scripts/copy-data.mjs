// Copies versioned datasets to public/data so they are downloadable at /data/<id>/<version>.json
import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const src = path.join(root, 'data')
const dest = path.join(root, 'public/data')
fs.rmSync(dest, { recursive: true, force: true })
fs.cpSync(path.join(src, 'datasets'), dest, { recursive: true })
fs.copyFileSync(path.join(src, 'registry.json'), path.join(dest, 'registry.json'))
console.log('copied datasets to public/data')

import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { datasetIds, loadDataset } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { ALL_MODELS } from '@/lib/models'
import type { Source } from '@/lib/data/types'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/sources', m.nav.sources, m.sources.intro)
}

export default async function SourcesPage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const datasets = await Promise.all(datasetIds().map((id) => loadDataset(id)))
  const metas = [...datasets.map((d) => d.meta), ...ALL_MODELS]
  const bySource = new Map<string, { source: Source; usedBy: { id: string; title: string }[] }>()
  for (const meta of metas) {
    for (const s of meta.sources) {
      const key = `${s.name}|${s.citation}`
      const entry = bySource.get(key) ?? { source: s, usedBy: [] }
      entry.usedBy.push({ id: meta.id, title: pick(meta.title, locale) })
      bySource.set(key, entry)
    }
  }
  const entries = [...bySource.values()].sort((a, b) => a.source.name.localeCompare(b.source.name))
  return (
    <>
      <h1>{m.nav.sources}</h1>
      <p className="lead">{m.sources.intro}</p>
      <ul className="doc-list">
        {entries.map(({ source, usedBy }) => (
          <li key={`${source.name}|${source.citation}`} className="panel">
            <h2 className="doc-title">{source.url ? <a href={source.url} rel="noopener noreferrer">{source.name}</a> : source.name}</h2>
            <p className="small">{source.citation}</p>
            <p className="small muted">
              {m.sources.usedBy}:{' '}
              {usedBy.map((u, i) => <span key={u.id}>{i > 0 ? ', ' : ''}<a href={`/${locale}/data#${u.id}`}>{u.title}</a></span>)}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}

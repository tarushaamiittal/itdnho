import type { ModelMeta, Provenance } from '@/lib/data/types'
import type { Messages } from '@/lib/i18n/dictionary'
import { formatDate } from '@/lib/i18n/dictionary'
import { pick, type Locale } from '@/lib/i18n/config'
import { StatusBadge } from './StatusBadge'

type Meta = Provenance | ModelMeta

/** Collapsible source/date/version/status note. Shown under every chart, table and calculator. */
export function ProvenanceNote({
  items,
  locale,
  m,
  open = false,
}: {
  items: { kind: 'dataset' | 'model'; meta: Meta }[]
  locale: Locale
  m: Pick<Messages, 'provenance' | 'status'>
  open?: boolean
}) {
  const p = m.provenance
  const date = (d: string | null) => (d ? formatDate(d, locale) : p.notRecorded)
  return (
    <details className="provenance" open={open}>
      <summary>
        {p.title}:{' '}
        {items.map(({ meta }) => (
          <span key={meta.id}>
            <StatusBadge status={meta.status} placeholder={meta.placeholder} m={m.status} />{' '}
          </span>
        ))}
      </summary>
      {items.map(({ kind, meta }) => (
        <div key={meta.id}>
          <dl>
            <dt>{kind === 'model' ? p.model : p.dataset}</dt>
            <dd>{pick(meta.title, locale)} <code>{meta.id}</code></dd>
            <dt>{p.source}</dt>
            <dd>
              {meta.sources.map((s, i) => (
                <div key={i}>
                  {s.url ? <a href={s.url} rel="noopener noreferrer">{s.name}</a> : s.name}
                  {s.citation ? <span>: {s.citation}</span> : null}
                </div>
              ))}
            </dd>
            <dt>{p.published}</dt>
            <dd>{date(meta.publishedDate)}</dd>
            <dt>{p.retrieved}</dt>
            <dd>{date(meta.retrievedDate)}</dd>
            <dt>{p.version}</dt>
            <dd><code>{meta.version}</code></dd>
            <dt>{p.status}</dt>
            <dd><StatusBadge status={meta.status} placeholder={meta.placeholder} m={m.status} /></dd>
          </dl>
          {meta.notes ? <p className="small">{pick(meta.notes, locale)}</p> : null}
        </div>
      ))}
    </details>
  )
}

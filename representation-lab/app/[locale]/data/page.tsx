import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { currentVersion, datasetIds, loadDataset, versionsOf } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { formatDate } from '@/lib/i18n/dictionary'
import { ALL_MODELS } from '@/lib/models'
import { StatusBadge } from '@/components/StatusBadge'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/data', m.nav.data, m.data.intro)
}

export default async function DataPage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const ids = datasetIds()
  const datasets = await Promise.all(ids.map((id) => loadDataset(id)))
  const p = m.provenance
  const date = (d: string | null) => (d ? formatDate(d, locale) : p.notRecorded)
  return (
    <>
      <h1>{m.nav.data}</h1>
      <p className="lead">{m.data.intro}</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>{p.dataset}</th><th>{p.status}</th><th>{p.version}</th><th>{p.published}</th><th>{p.retrieved}</th><th></th></tr>
          </thead>
          <tbody>
            {datasets.map(({ meta }) => (
              <tr key={meta.id} id={meta.id}>
                <td><strong>{pick(meta.title, locale)}</strong><br /><code className="small">{meta.id}</code>
                  {meta.notes && <p className="small muted" style={{ margin: '0.3rem 0 0' }}>{pick(meta.notes, locale)}</p>}
                </td>
                <td><StatusBadge status={meta.status} placeholder={meta.placeholder} m={m.status} /></td>
                <td>
                  {versionsOf(meta.id as never).map((v) => (
                    <div key={v}><code>{v}</code>{v === currentVersion(meta.id as never) ? <span className="small muted"> ({m.data.current})</span> : null}</div>
                  ))}
                </td>
                <td className="small">{date(meta.publishedDate)}</td>
                <td className="small">{date(meta.retrievedDate)}</td>
                <td><a href={`/data/${meta.id}/${meta.version}.json`} download>{m.data.download}</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>{m.data.models}</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{p.model}</th><th>{p.status}</th><th>{p.version}</th></tr></thead>
          <tbody>
            {ALL_MODELS.map((mm) => (
              <tr key={mm.id}>
                <td><strong>{pick(mm.title, locale)}</strong><br /><code className="small">{mm.id}</code>
                  {mm.notes && <p className="small muted" style={{ margin: '0.3rem 0 0' }}>{pick(mm.notes, locale)}</p>}</td>
                <td><StatusBadge status={mm.status} m={m.status} /></td>
                <td><code>{mm.version}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadDataset } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { formatDate } from '@/lib/i18n/dictionary'
import { StatusBanner } from '@/components/Banner'
import { ProvenanceNote } from '@/components/Provenance'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/parliament/documents', m.documents.title, m.documents.intro)
}

export default async function DocumentsPage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const ds = await loadDataset('documents')
  const d = m.documents
  return (
    <>
      <h1>{d.title}</h1>
      <p className="lead">{d.intro}</p>
      <StatusBanner items={[ds.meta]} m={m.banner} />
      <ul className="doc-list">
        {ds.data.map((doc) => (
          <li key={doc.id} className="panel">
            <p className="small muted">{d.kinds[doc.kind]}{doc.date ? ` · ${formatDate(doc.date, locale)}` : ''}</p>
            <h2 className="doc-title">
              {doc.availability === 'available' && doc.source?.url
                ? <a href={doc.source.url} rel="noopener noreferrer">{pick(doc.title, locale)}</a>
                : pick(doc.title, locale)}
            </h2>
            <span className={`badge ${doc.availability === 'available' ? 'verified' : 'provisional'}`}>{d.availability[doc.availability]}</span>
          </li>
        ))}
      </ul>
      <ProvenanceNote locale={locale} m={m} items={[{ kind: 'dataset', meta: ds.meta }]} />
    </>
  )
}

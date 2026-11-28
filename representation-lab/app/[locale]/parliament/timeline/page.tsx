import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadDataset } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { formatDate } from '@/lib/i18n/dictionary'
import { StatusBanner } from '@/components/Banner'
import { StatusBadge } from '@/components/StatusBadge'
import { ProvenanceNote } from '@/components/Provenance'
import { Citations } from '@/components/Citations'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/parliament/timeline', m.timeline.title, m.timeline.intro)
}

export default async function TimelinePage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const ds = await loadDataset('timeline')
  const events = [...ds.data].sort((a, b) => a.date.localeCompare(b.date))
  return (
    <>
      <h1>{m.timeline.title}</h1>
      <p className="lead">{m.timeline.intro}</p>
      <StatusBanner items={[ds.meta]} m={m.banner} />
      <ol className="timeline">
        {events.map((e) => (
          <li key={e.id} id={e.id}>
            <time dateTime={e.date}>{formatDate(e.date, locale)}</time> <StatusBadge status={e.status} m={m.status} />
            <h3>{pick(e.title, locale)}</h3>
            <p>{pick(e.description, locale)}</p>
            <Citations sources={e.citations} pendingLabel={m.timeline.citationPending} />
          </li>
        ))}
      </ol>
      <ProvenanceNote locale={locale} m={m} items={[{ kind: 'dataset', meta: ds.meta }]} />
    </>
  )
}

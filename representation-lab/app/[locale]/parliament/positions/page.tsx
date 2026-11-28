import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadDataset } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { formatDate, numberFormatter } from '@/lib/i18n/dictionary'
import { StatusBanner } from '@/components/Banner'
import { ProvenanceNote } from '@/components/Provenance'
import { Citations } from '@/components/Citations'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/parliament/positions', m.positions.title, m.positions.intro)
}

export default async function PositionsPage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const [positions, divisions, houses] = await Promise.all([loadDataset('positions'), loadDataset('divisions'), loadDataset('houses')])
  const p = m.positions
  const nf = numberFormatter(locale)
  const houseName = (id: string) => {
    const h = houses.data.find((x) => x.id === id)
    return h ? pick(h.name, locale) : id
  }
  return (
    <>
      <h1>{p.title}</h1>
      <p className="lead">{p.intro}</p>
      <StatusBanner items={[positions.meta, divisions.meta]} m={m.banner} />

      {positions.data.length === 0 ? (
        <div className="pending" role="note">{p.none}</div>
      ) : (
        <ul className="doc-list">
          {positions.data.map((x) => (
            <li key={x.id} className="panel">
              <p className="small muted">{formatDate(x.date, locale)}</p>
              <h2 className="doc-title">{pick(x.actor.name, locale)}{x.actor.party ? ` (${x.actor.party})` : ''}</h2>
              <p><strong>{p.stances[x.stance]}</strong>: {pick(x.summary, locale)}</p>
              <Citations sources={[x.citation]} pendingLabel={m.timeline.citationPending} />
            </li>
          ))}
        </ul>
      )}

      <h2>{p.divisionsTitle}</h2>
      {divisions.data.length === 0 ? (
        <div className="pending" role="note">{p.divisionsNone}</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th></th><th className="num">{p.ayes}</th><th className="num">{p.noes}</th><th className="num">{p.abstentions}</th><th></th></tr>
            </thead>
            <tbody>
              {divisions.data.map((d) => (
                <tr key={d.id}>
                  <td>{formatDate(d.date, locale)} · {houseName(d.house)}<br />{pick(d.motion, locale)}<Citations sources={[d.citation]} pendingLabel={m.timeline.citationPending} /></td>
                  <td className="num">{nf.format(d.ayes)}</td>
                  <td className="num">{nf.format(d.noes)}</td>
                  <td className="num">{d.abstentions === null ? '–' : nf.format(d.abstentions)}</td>
                  <td>{p.results[d.result]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ProvenanceNote locale={locale} m={m} items={[{ kind: 'dataset', meta: positions.meta }, { kind: 'dataset', meta: divisions.meta }]} />
    </>
  )
}

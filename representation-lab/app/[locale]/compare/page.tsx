import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { loadDataset } from '@/lib/data/registry'
import { pick } from '@/lib/i18n/config'
import { StatusBanner } from '@/components/Banner'
import { ProvenanceNote } from '@/components/Provenance'
import { Citations } from '@/components/Citations'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/compare', m.nav.compare, m.compare.intro)
}

export default async function Compare({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const ds = await loadDataset('bill-comparison')
  const c = m.compare
  const filled = ds.data.rows.some((r) => r.april || r.november)
  const blocked = !filled || ds.meta.status !== 'verified'
  return (
    <>
      <h1>{m.nav.compare}</h1>
      <p className="lead">{c.intro}</p>
      {blocked && (
        <div className="banner provisional" role="status" data-testid="compare-blocked">
          <p><strong>{c.blockedTitle}.</strong> {c.blockedBody}</p>
        </div>
      )}
      <StatusBanner items={[ds.meta]} m={m.banner} />
      <div className="table-wrap">
        <table className="compare">
          <thead>
            <tr>
              <th>{c.provision}</th>
              <th>{pick(ds.data.bills.april, locale)}</th>
              <th>{pick(ds.data.bills.november, locale)}</th>
            </tr>
          </thead>
          <tbody>
            {ds.data.rows.map((r) => (
              <tr key={r.key} id={r.key}>
                <th scope="row">{pick(r.label, locale)}</th>
                {[r.april, r.november].map((cell, i) => (
                  <td key={i}>
                    {cell && !blocked ? (
                      <>{pick(cell.text, locale)}<Citations sources={[cell.citation]} pendingLabel={m.timeline.citationPending} /></>
                    ) : (
                      <span className="muted small">{c.empty}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ProvenanceNote locale={locale} m={m} items={[{ kind: 'dataset', meta: ds.meta }]} />
    </>
  )
}

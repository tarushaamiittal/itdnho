import { Suspense } from 'react'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { currentPins, loadDataset } from '@/lib/data/registry'
import { CURRENT_REPRESENTATION_MODEL, MODEL } from '@/lib/calc/representation'
import { shareBlock } from '@/lib/share'
import { TOOLS } from '@/lib/tools'
import { CurrentExplorer } from '@/components/representation/CurrentExplorer'
import { StatusBanner } from '@/components/Banner'
import { ProvenanceNote } from '@/components/Provenance'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/explore/current', m.current.title, m.current.intro)
}

export default async function CurrentPage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const [regions, seats, population, electors] = await Promise.all([
    loadDataset('regions'), loadDataset('ls-seats'), loadDataset('population-2011'), loadDataset('electors-2024'),
  ])
  const metas = [regions.meta, seats.meta, population.meta, electors.meta]
  const gated = [...metas, MODEL]
  const line = [
    `${m.site.name} · ${m.footer.disclosure}`,
    metas.map((d) => `${d.id}@${d.version}`).join(' · '),
    metas.some((d) => d.placeholder) ? m.status.placeholderHelp : '',
  ].filter(Boolean)
  return (
    <>
      <h1>{m.current.title}</h1>
      <p className="lead">{m.current.intro}</p>
      <StatusBanner items={gated} m={m.banner} />
      <Suspense fallback={null}>
      <CurrentExplorer
        locale={locale}
        regions={regions.data}
        seats={seats.data}
        population={population.data}
        electors={electors.data}
        pins={currentPins(TOOLS.representation.datasets)}
        modelVersion={CURRENT_REPRESENTATION_MODEL}
        block={shareBlock(gated)}
        provenanceLine={line}
        figures={!metas.some((d) => d.placeholder)}
        m={{ current: m.current, share: m.share, shareText: m.shareText, simulate: m.simulate }}
      />
      </Suspense>
      <ProvenanceNote locale={locale} m={m} items={[{ kind: 'model', meta: MODEL }, ...metas.map((meta) => ({ kind: 'dataset' as const, meta }))]} />
    </>
  )
}

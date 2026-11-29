import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { currentPins, loadDataset } from '@/lib/data/registry'
import { CURRENT_ALLOCATION_MODEL, MODEL } from '@/lib/calc/allocation'
import { FEATURES } from '@/lib/flags'
import { shareBlock } from '@/lib/share'
import { TOOLS } from '@/lib/tools'
import { HypotheticalBanner, StatusBanner } from '@/components/Banner'
import { ProvenanceNote } from '@/components/Provenance'
import { StatusBadge } from '@/components/StatusBadge'
import { Simulator } from '@/components/simulation/Simulator'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/explore/simulate', m.simulate.title, m.simulate.intro)
}

export default async function SimulatePage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  if (!FEATURES.simulation) notFound()
  const [regions, seats, population] = await Promise.all([loadDataset('regions'), loadDataset('ls-seats'), loadDataset('population-2011')])
  const gated = [regions.meta, seats.meta, population.meta, MODEL]
  return (
    <>
      <h1>{m.simulate.title} <StatusBadge status="hypothetical" m={m.status} /></h1>
      <p className="lead">{m.simulate.intro}</p>
      <HypotheticalBanner m={m.banner} />
      <StatusBanner items={gated} m={m.banner} />
      <Suspense fallback={null}>
        <Simulator
          locale={locale}
          regions={regions.data}
          seats={seats.data}
          population={population.data}
          pins={currentPins(TOOLS.simulation.datasets)}
          modelVersion={CURRENT_ALLOCATION_MODEL}
          block={shareBlock(gated)}
          figures={![regions.meta, seats.meta, population.meta].some((d) => d.placeholder)}
          m={{ simulate: m.simulate, share: m.share, current: m.current, shareText: m.shareText }}
        />
      </Suspense>
      <ProvenanceNote locale={locale} m={m} items={[{ kind: 'model', meta: MODEL }, ...[regions.meta, seats.meta, population.meta].map((meta) => ({ kind: 'dataset' as const, meta }))]} />
    </>
  )
}

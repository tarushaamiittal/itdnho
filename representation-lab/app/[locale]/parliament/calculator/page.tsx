import { Suspense } from 'react'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { currentPins, loadDataset } from '@/lib/data/registry'
import { CURRENT_AMENDMENT_MODEL, MODEL } from '@/lib/calc/amendment'
import { shareBlock } from '@/lib/share'
import { AmendmentCalculator } from '@/components/calculator/AmendmentCalculator'
import { StatusBanner } from '@/components/Banner'
import { ProvenanceNote } from '@/components/Provenance'
import { StatusBadge } from '@/components/StatusBadge'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/parliament/calculator', m.calculator.title, m.calculator.intro)
}

export default async function CalculatorPage({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  const [houses, presets] = await Promise.all([loadDataset('houses'), loadDataset('presets')])
  const gated = [houses.meta, presets.meta, MODEL]
  const c = m.calculator
  return (
    <>
      <p className="eyebrow">Article 368</p>
      <h1>{c.title} <StatusBadge status={MODEL.status} m={m.status} /></h1>
      <p className="lead">{c.intro}</p>
      <div className="tests-def">
        <div><strong>1</strong> {c.testA}</div>
        <div><strong>2</strong> {c.testB}</div>
      </div>
      <details className="explain">
        <summary>{c.explainTitle}</summary>
        <p>{c.explainA}</p>
        <p>{c.explainB}</p>
      </details>
      <StatusBanner items={gated} m={m.banner} />
      <Suspense fallback={null}>
        <AmendmentCalculator
          locale={locale}
          houses={houses.data}
          presets={presets.data}
          pins={currentPins(['houses'])}
          modelVersion={CURRENT_AMENDMENT_MODEL}
          block={shareBlock(gated)}
          m={{ calculator: m.calculator, share: m.share, status: m.status, shareText: m.shareText, simulate: m.simulate }}
        />
      </Suspense>
      <ProvenanceNote
        locale={locale}
        m={m}
        items={[{ kind: 'model', meta: MODEL }, { kind: 'dataset', meta: houses.meta }, { kind: 'dataset', meta: presets.meta }]}
      />
    </>
  )
}

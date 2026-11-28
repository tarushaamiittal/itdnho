import Link from 'next/link'
import { pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'
import { FEATURES } from '@/lib/flags'
import { StatusBadge } from '@/components/StatusBadge'

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '/explore', m.nav.explore)
}

export default async function Explore({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return (
    <>
      <h1>{m.nav.explore}</h1>
      <p className="lead">{m.explore.intro}</p>
      <div className="cards">
        <Link href={`/${locale}/explore/current`} className="card">
          <h2>{m.explore.currentTitle}</h2>
          <p>{m.explore.currentDesc}</p>
        </Link>
        {FEATURES.simulation && (
          <Link href={`/${locale}/explore/simulate`} className="card">
            <h2>{m.explore.simulateTitle} <StatusBadge status="hypothetical" m={m.status} /></h2>
            <p>{m.explore.simulateDesc}</p>
          </Link>
        )}
      </div>
    </>
  )
}

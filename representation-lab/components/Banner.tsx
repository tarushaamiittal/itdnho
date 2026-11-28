import type { Messages } from '@/lib/i18n/dictionary'
import type { Status } from '@/lib/data/types'

export function StatusBanner({ items, m }: { items: { status: Status; placeholder: boolean }[]; m: Messages['banner'] }) {
  const placeholder = items.some((i) => i.placeholder)
  const provisional = items.some((i) => i.status === 'provisional')
  const hypothetical = items.some((i) => i.status === 'hypothetical')
  return (
    <>
      {placeholder && (
        <div className="banner placeholder" role="note"><p>{m.placeholder}</p></div>
      )}
      {!placeholder && provisional && (
        <div className="banner provisional" role="note"><p>{m.provisional}</p></div>
      )}
      {hypothetical && (
        <div className="banner hypothetical" role="note"><p>{m.hypothetical}</p></div>
      )}
    </>
  )
}

export function HypotheticalBanner({ m }: { m: Messages['banner'] }) {
  return <div className="banner hypothetical" role="note"><p><strong>{m.hypothetical}</strong></p></div>
}

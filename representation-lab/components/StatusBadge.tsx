import type { Status } from '@/lib/data/types'
import type { Messages } from '@/lib/i18n/dictionary'

export function StatusBadge({ status, placeholder, m }: { status: Status; placeholder?: boolean; m: Messages['status'] }) {
  const key = placeholder ? 'placeholder' : status
  const help = placeholder ? m.placeholderHelp : m[`${status}Help` as const]
  return (
    <span className={`badge ${key}`} title={help}>
      {placeholder ? m.placeholder : m[status]}
    </span>
  )
}

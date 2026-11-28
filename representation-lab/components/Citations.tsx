import type { Source } from '@/lib/data/types'

export function Citations({ sources, pendingLabel }: { sources: Source[]; pendingLabel: string }) {
  if (sources.length === 0) return <span className="badge provisional" data-testid="citation-pending">{pendingLabel}</span>
  return (
    <ul className="citations small">
      {sources.map((s, i) => (
        <li key={i}>
          {s.url ? <a href={s.url} rel="noopener noreferrer">{s.name}</a> : <strong>{s.name}</strong>}
          {s.citation ? <span className="muted">: {s.citation}</span> : null}
        </li>
      ))}
    </ul>
  )
}

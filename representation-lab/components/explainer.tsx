import type { ReactNode } from 'react'

/** Structured building blocks for MDX explainers. */
export function Section({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <section id={id} className="explainer-section" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  )
}

export function KeyPoint({ children }: { children: ReactNode }) {
  return <aside className="keypoint">{children}</aside>
}

export function SourceNote({ children }: { children: ReactNode }) {
  return <p className="small muted">{children}</p>
}

export function ContentPending({ label = 'Content pending', children }: { label?: string; children?: ReactNode }) {
  return (
    <div className="pending" role="note">
      <strong>{label}</strong>
      {children ? <div className="small">{children}</div> : null}
    </div>
  )
}

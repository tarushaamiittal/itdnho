'use client'
import { useState } from 'react'
import type { Messages } from '@/lib/i18n/dictionary'
import type { ShareBlock } from '@/lib/share'

/**
 * Permalink + share-card controls. The card link only exists when the share
 * gate (lib/share.ts) allows it; otherwise the reason is shown instead.
 */
export function ShareBar({ path, ogPath, block, m }: { path: string; ogPath: string; block: ShareBlock; m: Messages['share'] }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    const url = new URL(path, window.location.origin).toString()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt(m.copyLink, url)
    }
  }
  return (
    <div className="panel share" data-testid="share-bar">
      <h2>{m.title}</h2>
      <div className="row">
        <button type="button" onClick={copy}>{copied ? m.copied : m.copyLink}</button>
        <a className="button" href={path}>{m.title} ↗</a>
        {block === null ? (
          <a className="button primary" href={ogPath} target="_blank" rel="noopener" data-testid="share-card">{m.openCard}</a>
        ) : (
          <button type="button" disabled data-testid="share-card-disabled">{m.openCard}</button>
        )}
      </div>
      {block === 'placeholder' && <p className="small muted">{m.blockedPlaceholder}</p>}
      {block === 'provisional' && <p className="small muted">{m.blockedProvisional}</p>}
      <p className="small muted">{m.permalinkNote}</p>
    </div>
  )
}

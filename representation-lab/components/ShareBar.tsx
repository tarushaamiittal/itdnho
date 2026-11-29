'use client'
import { useEffect, useState } from 'react'
import type { Messages } from '@/lib/i18n/dictionary'
import type { ShareBlock } from '@/lib/share'
import { shareLinks } from '@/lib/shareText'

/**
 * Sharing for a result: the phone's share sheet, WhatsApp, X, Telegram,
 * Facebook and copy-link, all pointing at the permalink, with a fixed
 * pre-written message. The share IMAGE stays behind the gate in lib/share.ts.
 */
export function ShareBar({ path, ogPath, block, text, m }: { path: string; ogPath: string; block: ShareBlock; text: string; m: Messages['share'] }) {
  const [url, setUrl] = useState(path)
  const [copied, setCopied] = useState(false)
  const [canNative, setCanNative] = useState(false)
  useEffect(() => {
    setUrl(new URL(path, window.location.origin).toString())
    setCanNative(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [path])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt(m.copyLink, url)
    }
  }
  async function native() {
    try { await navigator.share({ title: document.title, text, url }) } catch { /* cancelled */ }
  }
  const links = shareLinks(text, url)
  const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

  return (
    <section className="panel share" data-testid="share-bar" aria-labelledby="share-h">
      <h2 id="share-h">{m.title}</h2>
      <p className="share-message small" data-testid="share-message">
        <span className="muted">{m.message}:</span> “{text}”
      </p>
      <div className="share-buttons">
        {canNative && <button type="button" className="primary" onClick={native} data-testid="share-native">{m.native}</button>}
        <a className="button share-wa" href={links.whatsapp} {...ext} data-testid="share-whatsapp">{m.whatsapp}</a>
        <a className="button" href={links.x} {...ext} data-testid="share-x">{m.x}</a>
        <a className="button" href={links.telegram} {...ext} data-testid="share-telegram">{m.telegram}</a>
        <a className="button" href={links.facebook} {...ext} data-testid="share-facebook">{m.facebook}</a>
        <button type="button" onClick={copy} data-testid="share-copy">{copied ? m.copied : m.copyLink}</button>
      </div>
      <div className="row" style={{ marginTop: '0.6rem' }}>
        <a className="small" href={path} data-testid="share-permalink">{m.openResult}</a>
        {block === null ? (
          <a className="button" href={ogPath} {...ext} data-testid="share-card">{m.openCard}</a>
        ) : (
          <button type="button" disabled data-testid="share-card-disabled">{m.openCard}</button>
        )}
      </div>
      {block === 'placeholder' && <p className="small muted">{m.blockedPlaceholder}</p>}
      {block === 'provisional' && <p className="small muted">{m.blockedProvisional}</p>}
      <p className="small muted">{m.permalinkNote}</p>
    </section>
  )
}

'use client'
import { useEffect, useState } from 'react'

/** WhatsApp share for the satire video: links back to the video section on this page. */
export function DakuShare({ label, text }: { label: string; text: string }) {
  const [href, setHref] = useState(`https://wa.me/?text=${encodeURIComponent(text)}`)
  useEffect(() => {
    const url = window.location.href.split('#')[0] + '#daku'
    setHref(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`)
  }, [text])
  return (
    <a className="button share-wa" href={href} target="_blank" rel="noopener noreferrer">{label}</a>
  )
}

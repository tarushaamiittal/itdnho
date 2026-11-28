/* eslint-disable @next/next/no-img-element */
import { IYC_LOGO } from '@/lib/site'

/**
 * Official IYC logo, shown only once the file has been supplied
 * (put it at public/brand/<file> and set IYC_LOGO in lib/site.ts).
 * We never redraw an organisation's logo.
 */
export function IycLogo({ className, alt }: { className: string; alt: string }) {
  if (!IYC_LOGO) return null
  return <img src={IYC_LOGO.src} width={IYC_LOGO.width} height={IYC_LOGO.height} alt={alt} className={className} />
}

/** Site mark: a small original tricolour seat motif (not an emblem). */
export function SiteMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 26 26" aria-hidden="true">
      <rect width="26" height="26" rx="7" fill="var(--navy)" />
      <path d="M5 19a8 8 0 0 1 16 0" fill="none" stroke="#FF9933" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.1 4.2" />
      <path d="M8.5 19a4.5 4.5 0 0 1 9 0" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.1 3.6" />
      <circle cx="13" cy="19" r="1.5" fill="#2FA83A" />
    </svg>
  )
}

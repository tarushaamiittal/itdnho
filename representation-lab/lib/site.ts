/**
 * Site-wide constants. The name is a working title pending team sign-off:
 * renaming the site is a one-line change here (plus messages/*.json `site.*`).
 */
export const SITE_NAME = 'Representation Lab'
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

/**
 * Official IYC logo. Null until the team supplies the file.
 * To enable: copy the official file to public/brand/iyc-logo.svg (or .png)
 * and set e.g. { src: '/brand/iyc-logo.svg', width: 120, height: 40 }.
 */
export const IYC_LOGO: { src: string; width: number; height: number } | null = { src: '/brand/iyc-logo.png', width: 225, height: 225 }

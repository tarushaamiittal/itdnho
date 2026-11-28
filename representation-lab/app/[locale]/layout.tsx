import '../globals.css'
import type { ReactNode } from 'react'
import type { Viewport } from 'next'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { localeStaticParams, pageMetadata, resolve, type LocaleParams } from '@/lib/i18n/server'

export const dynamicParams = false
export const generateStaticParams = localeStaticParams

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolve(params)
  return pageMetadata(locale, m, '')
}

export default async function LocaleLayout({ children, params }: { children: ReactNode } & LocaleParams) {
  const { locale, m } = await resolve(params)
  return (
    <html lang={locale}>
      <body>
        <a className="skip" href="#main">{m.site.skip}</a>
        <Header locale={locale} m={m} />
        <main id="main" className="container">{children}</main>
        <Footer locale={locale} m={m} />
      </body>
    </html>
  )
}

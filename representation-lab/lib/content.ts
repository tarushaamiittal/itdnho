import type { ComponentType } from 'react'
import type { Locale } from '@/lib/i18n/config'

type MDXModule = { default: ComponentType; metadata?: { title?: string; status?: string } }

/** Static MDX pages by locale, falling back to English for new languages. */
const PAGES: Record<string, Partial<Record<Locale, () => Promise<MDXModule>>>> = {
  about: { en: () => import('@/content/pages/about.en.mdx'), hi: () => import('@/content/pages/about.hi.mdx') },
  methodology: { en: () => import('@/content/pages/methodology.en.mdx'), hi: () => import('@/content/pages/methodology.hi.mdx') },
}

export const EXPLAINERS = ['varna', 'asma'] as const
export type ExplainerSlug = (typeof EXPLAINERS)[number]

const EXPLAINER_CONTENT: Record<ExplainerSlug, Partial<Record<Locale, () => Promise<MDXModule>>>> = {
  varna: { en: () => import('@/content/explainers/varna/en.mdx'), hi: () => import('@/content/explainers/varna/hi.mdx') },
  asma: { en: () => import('@/content/explainers/asma/en.mdx'), hi: () => import('@/content/explainers/asma/hi.mdx') },
}

export async function loadPageContent(page: keyof typeof PAGES, locale: Locale): Promise<ComponentType> {
  const loader = PAGES[page][locale] ?? PAGES[page].en!
  return (await loader()).default
}

export async function loadExplainer(slug: ExplainerSlug, locale: Locale): Promise<MDXModule> {
  const loader = EXPLAINER_CONTENT[slug][locale] ?? EXPLAINER_CONTENT[slug].en!
  return loader()
}

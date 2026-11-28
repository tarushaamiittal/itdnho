import type { MDXComponents } from 'mdx/types'
import { Section, KeyPoint, SourceNote, ContentPending } from '@/components/explainer'

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { Section, KeyPoint, SourceNote, ContentPending, ...components }
}

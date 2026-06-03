import type { Metadata } from 'next'
export const metadata: Metadata = {
  title: 'It Did Not Happen Overnight — Erosion of Indian Democracy',
  description: 'A citation-first public archive documenting institutional stress, democratic pressure points, rights violations, and constitutional-governance events in India from 1947 to the present.',
  openGraph: { title: 'It Did Not Happen Overnight', description: 'Erosion of Indian Democracy — A citation-first archive, 1947–present', type: 'website' },
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}

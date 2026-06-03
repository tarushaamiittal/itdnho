import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { isCronAuthorised } from '@/lib/auth'
import feedsConfig from '@/data/feeds.json'
async function fetchFeed(feed: { name: string; url: string }) {
  try {
    const res = await fetch(feed.url, { headers: { 'User-Agent': 'ITDNHO Archive Bot 1.0' }, signal: AbortSignal.timeout(12000) })
    if (!res.ok) return []
    const xml = await res.text()
    const items: any[] = []
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const get = (tag: string) => (m[1].match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>|<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)) || [])[1]?.replace(/<[^>]*>/g,'').trim() || ''
      const link = (m[1].match(/<link>([^<]+)<\/link>/) || [])[1]?.trim() || ''
      const title = get('title')
      if (title && link) items.push({ title, link, summary: get('description').slice(0,600), pubDate: get('pubDate') })
    }
    return items.slice(0,25)
  } catch { return [] }
}
export async function GET(req: NextRequest) { return handler(req) }
export async function POST(req: NextRequest) { return handler(req) }
async function handler(req: NextRequest) {
  if (!isCronAuthorised(req)) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const existing = await query(`SELECT source_urls FROM submissions WHERE created_at > now() - interval '7 days'`)
  const existingUrls = new Set((existing as any[]).flatMap((r: any) => r.source_urls || []))
  const results = { feeds: 0, inserted: 0, errors: 0 }
  for (const feed of (feedsConfig as any).feeds) {
    try {
      const items = await fetchFeed(feed); results.feeds++
      for (const item of items) {
        if (!existingUrls.has(item.link)) {
          existingUrls.add(item.link)
          try {
            await query(`INSERT INTO submissions (proposed_title,proposed_summary,source_urls,proposed_date,ingest_type,status) VALUES ($1,$2,$3,$4,'auto','Triage') ON CONFLICT DO NOTHING`, [item.title, item.summary, [item.link], item.pubDate ? new Date(item.pubDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]])
            results.inserted++
          } catch { results.errors++ }
        }
      }
    } catch { results.errors++ }
  }
  return NextResponse.json(results)
}

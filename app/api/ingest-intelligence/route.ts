/**
 * /api/ingest-intelligence/route.ts
 *
 * ITDNHO — Intelligence Feed Ingestion
 *
 * Processes party-affiliated and politically-aligned sources separately
 * from the main RSS feeds. Items land in submissions at status='Intelligence'
 * rather than 'Triage' — flagging them as leads that require independent
 * verification before a record can be drafted or published.
 *
 * Sources: INC Sandesh, National Herald, BJP press releases, Organiser
 *
 * The Claude drafting pipeline (/api/draft) handles Intelligence items
 * differently — it identifies what needs verification and suggests
 * corroboration queries rather than drafting directly.
 *
 * Runs every 12 hours (less frequently than main ingest — party publications
 * update slower than news feeds).
 */

import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const INTELLIGENCE_FEEDS = [
  {
    name: 'INC Sandesh',
    url: 'https://inc.in/feed',
    party: 'INC',
    note: 'Official Congress publication. Leads only — independent verification required.',
  },
  {
    name: 'National Herald',
    url: 'https://www.nationalheraldindia.com/feed',
    party: 'INC',
    note: 'Congress-affiliated. Higher journalistic standard but still party-aligned.',
  },
  {
    name: 'BJP Press Releases',
    url: 'https://www.bjp.org/rss/press-release',
    party: 'BJP',
    note: 'Official BJP statements. Useful for government narrative and policy leads.',
  },
  {
    name: 'Organiser',
    url: 'https://www.organiser.org/feed',
    party: 'RSS/BJP',
    note: 'RSS-affiliated weekly. Tracks Hindutva movement events and framing.',
  },
]

// Keywords that make an intelligence item worth processing
// Higher bar than main feeds — party content has more noise
const INTELLIGENCE_RELEVANCE_KEYWORDS = [
  'arrested', 'detained', 'uapa', 'sedition',
  'demolished', 'demolition', 'bulldozer',
  'ed raid', 'cbi arrest', 'enforcement directorate',
  'election commission', 'evm', 'voter', 'electoral fraud',
  'press freedom', 'journalist', 'media ban',
  'supreme court', 'high court', 'judgment',
  'tribal', 'adivasi', 'displacement',
  'protest', 'crackdown', 'killed',
  'minority', 'muslim', 'christian', 'dalit',
  'internet shutdown', 'blocked',
  'constitution', 'fundamental right', 'amendment',
  'lynching', 'mob violence', 'communal',
  'parliament suspended', 'mp arrested', 'mla arrested',
]

function isAuthorised(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header =
    req.headers.get('x-cron-secret') ||
    req.headers.get('authorization')?.replace('Bearer ', '')
  return header === secret
}

function isRelevant(title: string, summary: string): boolean {
  const text = `${title} ${summary}`.toLowerCase()
  return INTELLIGENCE_RELEVANCE_KEYWORDS.some(kw => text.includes(kw))
}

async function fetchFeed(url: string): Promise<Array<{ title: string; link: string; summary: string; pubDate: string }>> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ITDNHO Archive Bot 1.0' },
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) return []
    const xml = await res.text()

    // Simple RSS parser — extract items
    const items: Array<{ title: string; link: string; summary: string; pubDate: string }> = []
    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g)

    for (const match of itemMatches) {
      const item = match[1]
      const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/)?.[1] ||
                    item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/)?.[2] || ''
      const link = item.match(/<link>(.*?)<\/link>|<link href="(.*?)"/)?.[1] ||
                   item.match(/<link>(.*?)<\/link>|<link href="(.*?)"/)?.[2] || ''
      const summary = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>|<description>(.*?)<\/description>/s)?.[1] ||
                      item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>|<description>(.*?)<\/description>/s)?.[2] || ''
      const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || new Date().toISOString()

      if (title && link) {
        items.push({
          title: title.replace(/<[^>]*>/g, '').trim(),
          link: link.trim(),
          summary: summary.replace(/<[^>]*>/g, '').slice(0, 500).trim(),
          pubDate,
        })
      }
    }

    return items.slice(0, 20) // max 20 per feed
  } catch {
    return []
  }
}

export async function GET(req: NextRequest) { return handler(req) }
export async function POST(req: NextRequest) { return handler(req) }

async function handler(req: NextRequest) {
  if (!isAuthorised(req)) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: 'Supabase env vars missing' }, { status: 500 })
  }

  const supabase = createClient(supabaseUrl, serviceKey)

  // Fetch existing URLs to deduplicate
  const { data: existing } = await supabase
    .from('submissions')
    .select('source_urls')
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

  const existingUrls = new Set(
    (existing || []).flatMap(s => s.source_urls || []),
  )

  const results = {
    feeds_processed: 0,
    items_found: 0,
    items_relevant: 0,
    items_inserted: 0,
  }

  const toInsert: Array<{
    proposed_title: string
    proposed_summary: string
    source_urls: string[]
    ingest_type: string
    ingest_source_type: string
    ingest_source_party: string
    ingest_source_name: string
    status: string
    proposed_date: string
    reviewer_notes: string
  }> = []

  for (const feed of INTELLIGENCE_FEEDS) {
    const items = await fetchFeed(feed.url)
    results.feeds_processed++
    results.items_found += items.length

    for (const item of items) {
      if (existingUrls.has(item.link)) continue
      if (!isRelevant(item.title, item.summary)) continue

      existingUrls.add(item.link)
      results.items_relevant++

      toInsert.push({
        proposed_title: item.title,
        proposed_summary: item.summary,
        source_urls: [item.link],
        ingest_type: 'auto',
        ingest_source_type: 'intelligence',
        ingest_source_party: feed.party,
        ingest_source_name: feed.name,
        status: 'Intelligence',
        proposed_date: new Date(item.pubDate).toISOString().split('T')[0],
        reviewer_notes: `INTELLIGENCE FEED — ${feed.name} (${feed.party})\n${feed.note}\n\nThis item requires independent verification before a record can be drafted. The Claude pipeline will suggest corroboration queries.`,
      })
    }
  }

  if (toInsert.length > 0) {
    const { error } = await supabase.from('submissions').insert(toInsert)
    if (!error) results.items_inserted = toInsert.length
  }

  return NextResponse.json(results)
}

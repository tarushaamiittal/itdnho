/**
 * /api/x-monitor/route.ts
 *
 * ITDNHO — X/Twitter Monitoring via twitterapi.io
 *
 * Why twitterapi.io instead of the official X API:
 * - Official X API: $200/month minimum (new pay-per-use) for Basic search
 * - twitterapi.io: $0.15 per 1,000 tweets, pay-as-you-go, no monthly fee
 * - At our volume (~500 tweets/day across all keywords): ~$2.25/month
 * - No developer account approval process. API key in minutes.
 * - 99.99% uptime SLA, real-time data, historical access included
 *
 * This route:
 * 1. Runs hourly via Vercel Cron
 * 2. Searches for each keyword cluster in sequence
 * 3. Deduplicates against existing submissions (by tweet URL)
 * 4. Inserts relevant tweets into submissions table at status=Triage
 * 5. Claude drafting pipeline picks them up 30 mins later
 *
 * Setup:
 * - Sign up at twitterapi.io (free $0.10 credit, no card required to test)
 * - Add TWITTER_API_IO_KEY to .env.local and Vercel env vars
 * - Add this route to vercel.json crons
 */

import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Tweet {
  id: string
  text: string
  created_at: string
  author_id: string
  author_username?: string
  author_name?: string
  url?: string
  lang?: string
}

interface SearchResult {
  data: Tweet[]
  meta: {
    result_count: number
    newest_id?: string
    oldest_id?: string
  }
}

// ─── Keyword clusters ────────────────────────────────────────────────────────
// Grouped to minimise API calls while maximising coverage.
// Each cluster is one search query. twitterapi.io charges per tweet returned,
// not per query — so broader queries with OR operators are more efficient.

const KEYWORD_CLUSTERS = [
  // Detention, UAPA, sedition, bail
  '(UAPA OR "bail denied" OR "custodial death India" OR "sedition India" OR "undertrial India") lang:en',

  // Mob violence, cow vigilantism, lynching
  '("mob lynching India" OR "beef vigilante" OR "cow protection India" OR "Hindutva violence" OR "lynching India") lang:en',

  // Demolitions, bulldozer justice
  '("bulldozer India" OR "demolition notice" OR "bulldozer justice" OR "demolition Muslim" OR "illegal demolition India") lang:en',

  // Press freedom, journalist arrests
  '("journalist arrested India" OR "journalist FIR India" OR "press freedom India" OR "media ban India" OR "documentary blocked India") lang:en',

  // Judiciary, courts
  '("Supreme Court India bail" OR "judicial independence India" OR "judge arrested India" OR "contempt court activist") lang:en',

  // Electoral integrity
  '("vote chori" OR "EVM tampering" OR "election commission India bias" OR "electoral bond India" OR "voter rolls fake") lang:en',

  // Tribal, forest, displacement
  '("tribal displacement India" OR "forest rights India" OR "gram sabha fake" OR "adivasi protest" OR "Chita Andolan") lang:en',

  // Protests, crackdowns
  '("Section 144 India" OR "protest crackdown India" OR "farmer protest India" OR "lathi charge India" OR "tear gas India") lang:en',

  // Digital rights
  '("internet shutdown India" OR "IT rules India journalist" OR "X blocked India" OR "VPN ban India" OR "Pegasus India") lang:en',

  // Minorities, religion, communal
  '("communal violence India" OR "hate speech India" OR "church attack India" OR "Places of Worship Act" OR "mosque demolition India") lang:en',

  // Women, Dalits, caste
  '("dalit atrocity India" OR "caste violence India" OR "Dalit rape India" OR "women protest India" OR "sexual assault India police") lang:en',

  // Accountability, institutions
  '("RTI rejected India" OR "FCRA cancelled India" OR "NGO banned India" OR "PM CARES India" OR "waqf India demolition") lang:en',

  // Opposition, political persecution
  '("opposition arrested India" OR "CBI ED arrest politician" OR "defection BJP" OR "ED raid opposition India") lang:en',

  // Kashmir, Northeast, AFSPA
  '("AFSPA India" OR "encounter killing India" OR "fake encounter India" OR "Kashmir detained" OR "NRC India detention") lang:en',

  // Conversion, Love Jihad, anti-conversion
  '("love jihad FIR" OR "conversion arrest India" OR "anti-conversion India" OR "minority property India seized") lang:en',

  // Academic, education
  '("academic freedom India" OR "NCERT revision India" OR "professor arrested India" OR "university sedition India") lang:en',

  // Labour, workers
  '("labour strike India" OR "workers arrested India" OR "minimum wage India" OR "factory workers India protest") lang:en',

  // Hindi — detention and violence
  '(UAPA OR "मुस्लिम गिरफ्तार" OR "दलित उत्पीड़न" OR "बुलडोजर" OR "आदिवासी विस्थापन") lang:hi',

  // Hindi — press and protests
  '("पत्रकार गिरफ्तार" OR "दंगा" OR "किसान आंदोलन" OR "मॉब लिंचिंग" OR "हिरासत में मौत") lang:hi',
]

// Accounts whose tweets should always be checked (high signal sources)
const HIGH_SIGNAL_ACCOUNTS = [
  'the_wire_in',
  'article14live',
  'scroll_in',
  'theleaflet_in',
  'LiveLawIndia',
  'barandbench',
  'HRW',
  'RSF_en',
  'PUCL_India',
  'Maktoobmedia',
  'newslaundry',
  'frontline_india',
  'DownToEarthIndia',
  'IndiaSpend',
  'AltNews',
  'FactCheckerIn',
  'SabrangIndia',
  'amnesty',
  'ICJ_org',
  'amnestysasia',
  'puclindia',
  'gaon_connection',
]

// ─── Auth ────────────────────────────────────────────────────────────────────

function isAuthorised(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header =
    req.headers.get('x-cron-secret') ||
    req.headers.get('authorization')?.replace('Bearer ', '')
  return header === secret
}

// ─── twitterapi.io search ────────────────────────────────────────────────────

async function searchTweets(
  query: string,
  apiKey: string,
  maxResults = 20,
  sinceHours = 2,
): Promise<Tweet[]> {
  // Calculate start_time: look back sinceHours to avoid missing tweets
  const since = new Date(Date.now() - sinceHours * 60 * 60 * 1000)
  const startTime = since.toISOString()

  const params = new URLSearchParams({
    query,
    max_results: String(maxResults),
    start_time: startTime,
    tweet_fields: 'created_at,author_id,lang,text',
    expansions: 'author_id',
    user_fields: 'username,name',
  })

  const res = await fetch(
    `https://api.twitterapi.io/2/tweets/search/recent?${params}`,
    {
      headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json',
      },
    },
  )

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`twitterapi.io error ${res.status}: ${err}`)
  }

  const data: SearchResult = await res.json()

  // Enrich tweets with author username from includes
  const users: Record<string, { username: string; name: string }> = {}
  if ((data as any).includes?.users) {
    for (const u of (data as any).includes.users) {
      users[u.id] = { username: u.username, name: u.name }
    }
  }

  return (data.data || []).map(t => ({
    ...t,
    author_username: users[t.author_id]?.username,
    author_name: users[t.author_id]?.name,
    url: `https://x.com/${users[t.author_id]?.username || 'i'}/status/${t.id}`,
  }))
}

async function getAccountTimeline(
  username: string,
  apiKey: string,
  maxResults = 10,
): Promise<Tweet[]> {
  const params = new URLSearchParams({
    username,
    max_results: String(maxResults),
    tweet_fields: 'created_at,author_id,lang,text',
  })

  const res = await fetch(
    `https://api.twitterapi.io/2/user/tweets?${params}`,
    {
      headers: { 'X-API-Key': apiKey },
    },
  )

  if (!res.ok) return [] // silently skip unavailable accounts

  const data = await res.json()
  return (data.data || []).map((t: Tweet) => ({
    ...t,
    author_username: username,
    url: `https://x.com/${username}/status/${t.id}`,
  }))
}

// ─── Relevance pre-filter ────────────────────────────────────────────────────
// Even after keyword search, some tweets are tangential.
// This secondary filter keeps only tweets that are directly relevant.

const INDIA_SIGNALS = [
  'india', 'indian', 'delhi', 'mumbai', 'modi', 'bjp', 'congress',
  'kashmir', 'manipur', 'gujarat', 'uttar pradesh', 'up police',
  'supreme court', 'high court', 'parliament', 'lok sabha', 'rajya sabha',
  'ed raid', 'cbi', 'enforcement directorate', 'uapa', 'nsa',
  '#india', 'हिंदी', 'भारत',
]

function isIndiaRelevant(tweet: Tweet): boolean {
  const text = tweet.text.toLowerCase()
  return INDIA_SIGNALS.some(s => text.includes(s))
}

// ─── Main handler ─────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  return handler(req)
}
export async function POST(req: NextRequest) {
  return handler(req)
}

async function handler(req: NextRequest) {
  if (!isAuthorised(req)) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const apiKey = process.env.TWITTER_API_IO_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!apiKey) {
    return NextResponse.json(
      { error: 'TWITTER_API_IO_KEY not set. Sign up at twitterapi.io to get one.' },
      { status: 500 },
    )
  }

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: 'Supabase env vars missing' }, { status: 500 })
  }

  const supabase = createClient(supabaseUrl, serviceKey)

  // Fetch existing tweet URLs to deduplicate
  const { data: existing } = await supabase
    .from('submissions')
    .select('source_urls')
    .eq('ingest_type', 'auto')
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

  const existingUrls = new Set(
    (existing || []).flatMap(s => s.source_urls || []),
  )

  const results = {
    keyword_clusters_searched: 0,
    accounts_checked: 0,
    tweets_found: 0,
    tweets_india_relevant: 0,
    tweets_new: 0,
    tweets_inserted: 0,
    api_cost_estimate_usd: 0,
  }

  const toInsert: Array<{
    proposed_title: string
    proposed_summary: string
    source_urls: string[]
    ingest_type: string
    status: string
    proposed_date: string
  }> = []

  // ── 1. Keyword cluster searches ─────────────────────────────────────────

  for (const cluster of KEYWORD_CLUSTERS) {
    try {
      const tweets = await searchTweets(cluster, apiKey, 20, 2)
      results.keyword_clusters_searched++
      results.tweets_found += tweets.length
      results.api_cost_estimate_usd += tweets.length * 0.00015 // $0.15/1000

      const relevant = tweets.filter(
        t => isIndiaRelevant(t) && t.url && !existingUrls.has(t.url),
      )
      results.tweets_india_relevant += relevant.length

      for (const tweet of relevant) {
        if (tweet.url) existingUrls.add(tweet.url) // prevent dupe within this run
        results.tweets_new++
        toInsert.push({
          proposed_title: tweet.text.slice(0, 200),
          proposed_summary: `Tweet by @${tweet.author_username || tweet.author_id}: ${tweet.text}`,
          source_urls: [tweet.url || `https://x.com/i/status/${tweet.id}`],
          ingest_type: 'auto',
          status: 'Triage',
          proposed_date: tweet.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
        })
      }

      // Brief pause between clusters to stay within rate limits
      await new Promise(r => setTimeout(r, 300))
    } catch (err) {
      console.error(`Cluster search failed: "${cluster}"`, err)
    }
  }

  // ── 2. High-signal account timelines ────────────────────────────────────

  for (const username of HIGH_SIGNAL_ACCOUNTS) {
    try {
      const tweets = await getAccountTimeline(username, apiKey, 10)
      results.accounts_checked++
      results.tweets_found += tweets.length
      results.api_cost_estimate_usd += tweets.length * 0.00015

      const relevant = tweets.filter(
        t => !existingUrls.has(t.url || '') && isIndiaRelevant(t),
      )

      for (const tweet of relevant) {
        if (tweet.url) existingUrls.add(tweet.url)
        results.tweets_new++
        toInsert.push({
          proposed_title: tweet.text.slice(0, 200),
          proposed_summary: `Tweet by @${username} (@${tweet.author_username}): ${tweet.text}`,
          source_urls: [tweet.url || `https://x.com/i/status/${tweet.id}`],
          ingest_type: 'auto',
          status: 'Triage',
          proposed_date: tweet.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
        })
      }

      await new Promise(r => setTimeout(r, 200))
    } catch (err) {
      console.error(`Account timeline failed: @${username}`, err)
    }
  }

  // ── 3. Batch insert ─────────────────────────────────────────────────────

  if (toInsert.length > 0) {
    const { error } = await supabase.from('submissions').insert(toInsert)
    if (error) {
      console.error('Insert failed:', error)
    } else {
      results.tweets_inserted = toInsert.length
    }
  }

  results.api_cost_estimate_usd = Math.round(results.api_cost_estimate_usd * 1000) / 1000

  return NextResponse.json(results)
}

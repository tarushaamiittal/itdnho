/**
 * /api/draft/route.ts
 * 
 * ITDNHO — Claude Drafting Pipeline
 * 
 * This route runs after /api/ingest has populated the submissions table
 * with raw RSS/X items at status='Triage'. It:
 * 
 * 1. Fetches all Triage submissions
 * 2. Pre-filters by relevance keywords (no API call needed)
 * 3. For each relevant item, calls Claude to assess relevance and draft a record
 * 4. Saves the Claude draft back to the submission as reviewer_notes + structured JSON
 * 5. Moves status to 'Approved' (ready for human review) or 'Rejected' (not relevant)
 * 
 * Triggered by Vercel Cron 30 minutes after each RSS ingest run.
 * Protected by CRON_SECRET header.
 * 
 * Human is always the final step — nothing auto-publishes to records.
 */

import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Submission {
  id: string
  proposed_date: string | null
  proposed_title: string
  proposed_summary: string
  source_urls: string[]
  ingest_type: string
  status: string
  created_at: string
}

interface DraftRecord {
  relevant: boolean
  relevance_score: number        // 1-5, where 5 = definitely archive this
  rejection_reason?: string      // if relevant=false
  date: string                   // YYYY-MM-DD
  title: string                  // concise, factual, no editorialising
  what_happened: string          // 2-4 sentences, factual only
  why_it_matters: string         // 1-2 sentences, constitutional/democratic significance
  severity: 1 | 2 | 3 | 4 | 5  // 1=Foundational, 2=Notable, 3=Significant, 4=Severe, 5=Critical
  size: 'major' | 'minor'        // minor = local/individual incident
  confidence: 'High' | 'Medium' | 'Developing'
  preamble_tags: string[]        // from: Liberty, Equality, Justice, Democracy, Secularism, RuleOfLaw, Dignity, Integrity, Federalism, Sovereignty, Republic
  institution_tags: string[]     // e.g. SupremeCourt, Parliament, Police, HomeMinistry, ED, CBI, ElectionCommission, StateGovernment
  category_tags: string[]        // e.g. PressFreedom, CivilLiberties, MobViolence, ElectoralIntegrity, etc.
  sources: Array<{
    title: string
    url: string
    pub: string
  }>
  draft_notes: string            // anything the human reviewer should know
}

// ─── Constants ───────────────────────────────────────────────────────────────

// Pre-filter: item must contain at least one of these strings (case-insensitive)
// to be worth sending to Claude. Saves API cost on clearly irrelevant items.
const RELEVANCE_KEYWORDS = [
  'arrested', 'detained', 'uapa', 'sedition', 'habeas corpus',
  'lynched', 'lynching', 'mob', 'communal violence',
  'demolished', 'demolition', 'bulldozer',
  'press freedom', 'journalist', 'editor', 'media',
  'supreme court', 'high court', 'bail', 'custody',
  'election commission', 'evm', 'voter', 'electoral',
  'tribal', 'adivasi', 'displacement', 'forest rights',
  'protest', 'crackdown', 'tear gas', 'lathi', 'section 144',
  'enforcement directorate', 'ed raid', 'cbi', 'income tax raid',
  'internet shutdown', 'website blocked', 'banned',
  'hate speech', 'minority', 'muslim', 'christian', 'dalit',
  'rape', 'sexual assault', 'women',
  'constitution', 'amendment', 'ordinance', 'fundamental right',
  'farmers', 'labour', 'workers strike',
  'manipur', 'kashmir',
  'caa', 'nrc', 'citizenship',
  'pelted', 'fired', 'killed', 'died in custody',
  'rti', 'transparency', 'accountability',
  'pegasus', 'surveillance', 'spyware',
]

const SYSTEM_PROMPT = `You are the editorial AI for ITDNHO — "It Did Not Happen Overnight" — a citation-first public archive documenting the erosion of Indian democracy from 1947 to the present.

Your job is to assess whether a news item belongs in this archive, and if so, to draft a structured record for human review.

IMPORTANT — INTELLIGENCE ITEMS:
Some items arrive with ingest_source_type="intelligence". These come from party-affiliated publications (INC Sandesh, National Herald, BJP press releases etc.) and CANNOT be published without independent corroboration. For intelligence items:
- Set requires_verification=true
- Identify what specific factual claim needs to be verified
- Suggest 2-3 search queries that would find independent corroboration
- Do NOT set relevant=true unless the claim is independently verifiable from the item itself
- Draft the record structure but mark confidence=Developing

WHAT BELONGS IN THIS ARCHIVE:
- Constitutional amendments, Supreme Court judgments, Emergency powers
- Communal violence, mob lynchings, hate crime
- Press freedom violations, journalist arrests, media censorship or capture
- Arbitrary detention, UAPA/sedition/NSA misuse
- Electoral integrity failures (EVM controversy, voter roll manipulation, CCTV deletion)
- Minority persecution (Muslim, Christian, Dalit, Adivasi)
- Women's rights failures, institutional protection of harassers
- Tribal displacement, forest rights violations, dam protests
- Surveillance (Pegasus, DPDP Act)
- Bulldozer demolitions as extrajudicial punishment
- ED/CBI used against political opposition
- Judicial integrity failures (unexplained wealth, post-retirement appointments)
- Internet shutdowns
- Academic freedom violations
- Labour rights crackdowns
- Public infrastructure failures with accountability implications
- Hate speech by public figures with state impunity

WHAT DOES NOT BELONG:
- Routine crime with no democratic/institutional dimension
- Natural disasters
- Economic news without governance accountability angle
- Sports, entertainment, lifestyle
- Foreign affairs (unless directly involving Indian democratic institutions)
- Corporate news without regulatory capture or political dimension
- Party political opinion or electoral campaigning

SEVERITY SCALE:
1 - Foundational: Rights-affirming judgment, constitutional reform
2 - Notable: Institutional concern, policy failure, minor rights violation
3 - Significant: Documented rights violation, protest crackdown, media suppression
4 - Severe: Major institutional failure, mass rights violation, election interference
5 - Critical: Emergency powers, mass violence, judicial collapse, genocide risk

WRITING RULES (mandatory):
- No editorialising. No adjectives like "shocking", "alarming", "controversial"
- what_happened: factual account only, 2-4 sentences. Who, what, where, when.
- why_it_matters: constitutional/democratic significance only, 1-2 sentences
- title: concise, active voice, factual. Max 15 words. No quotation marks.
- If evidence is thin, set confidence=Developing and say so in draft_notes
- If you are unsure of the date, use the article publication date and note uncertainty

Respond ONLY with valid JSON matching the DraftRecord interface. No preamble, no markdown, no explanation outside the JSON.`

// ─── Auth helper ─────────────────────────────────────────────────────────────

function isAuthorised(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header = req.headers.get('x-cron-secret')
    || req.headers.get('authorization')?.replace('Bearer ', '')
  return header === secret
}

// ─── Relevance pre-filter ─────────────────────────────────────────────────────

function isRelevant(submission: Submission): boolean {
  const text = [
    submission.proposed_title,
    submission.proposed_summary,
    ...(submission.source_urls || []),
  ].join(' ').toLowerCase()
  return RELEVANCE_KEYWORDS.some(kw => text.includes(kw))
}

// ─── Claude call ─────────────────────────────────────────────────────────────

async function draftRecord(
  submission: Submission,
  anthropic: Anthropic,
): Promise<DraftRecord> {
  const userMessage = `Please assess and draft this news item for the ITDNHO archive.

TITLE: ${submission.proposed_title}
DATE: ${submission.proposed_date || 'Unknown — infer from context or use today'}
SUMMARY: ${submission.proposed_summary}
SOURCE URLS: ${submission.source_urls.join(', ')}

Respond with a JSON DraftRecord object only.`

  const response = await anthropic.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  })

  const raw = response.content
    .filter(b => b.type === 'text')
    .map(b => (b as { type: 'text'; text: string }).text)
    .join('')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/, '')
    .trim()

  return JSON.parse(raw) as DraftRecord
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

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const anthropicKey = process.env.ANTHROPIC_API_KEY

  if (!supabaseUrl || !serviceKey || !anthropicKey) {
    return NextResponse.json(
      { error: 'Missing required environment variables: SUPABASE_SERVICE_ROLE_KEY or ANTHROPIC_API_KEY' },
      { status: 500 },
    )
  }

  const supabase = createClient(supabaseUrl, serviceKey)
  const anthropic = new Anthropic({ apiKey: anthropicKey })

  // ── 1. Fetch all Triage items ───────────────────────────────────────────

  const { data: triageItems, error: fetchError } = await supabase
    .from('submissions')
    .select('*')
    .in('status', ['Triage', 'Intelligence'])
    .eq('ingest_type', 'auto')
    .order('created_at', { ascending: true })
    .limit(50) // process max 50 per run to stay within Vercel timeout

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 })
  }

  if (!triageItems || triageItems.length === 0) {
    return NextResponse.json({ message: 'No Triage items to process', processed: 0 })
  }

  // ── 2. Pre-filter ───────────────────────────────────────────────────────

  const relevant = triageItems.filter(isRelevant)
  const irrelevant = triageItems.filter(s => !isRelevant(s))

  // Mark irrelevant items as Rejected immediately — no Claude call needed
  if (irrelevant.length > 0) {
    const irrelevantIds = irrelevant.map(s => s.id)
    await supabase
      .from('submissions')
      .update({
        status: 'Rejected',
        reviewer_notes: 'Auto-rejected: no relevance keywords matched. Not relevant to democratic erosion archive.',
      })
      .in('id', irrelevantIds)
  }

  // ── 3. Draft each relevant item with Claude ─────────────────────────────

  const results = {
    total: triageItems.length,
    pre_filtered_out: irrelevant.length,
    sent_to_claude: relevant.length,
    approved: 0,
    rejected_by_claude: 0,
    errors: 0,
    records: [] as Array<{ id: string; title: string; status: string; relevance_score?: number }>,
  }

  for (const submission of relevant) {
    try {
      const draft = await draftRecord(submission, anthropic)

      if (!draft.relevant || draft.relevance_score < 2) {
        // Claude assessed as not archive-worthy
        await supabase
          .from('submissions')
          .update({
            status: 'Rejected',
            reviewer_notes: `Claude assessment: Not archive-relevant.\nReason: ${draft.rejection_reason || 'Relevance score too low'}\nScore: ${draft.relevance_score}/5`,
          })
          .eq('id', submission.id)

        results.rejected_by_claude++
        results.records.push({
          id: submission.id,
          title: submission.proposed_title,
          status: 'Rejected',
          relevance_score: draft.relevance_score,
        })
      } else {
        // Claude assessed as archive-worthy — move to Approved for human review
        const structuredDraft = JSON.stringify(draft, null, 2)

        const reviewerNotes = `
CLAUDE DRAFT — AWAITING HUMAN REVIEW

Relevance score: ${draft.relevance_score}/5
Confidence: ${draft.confidence}
Severity: ${draft.severity} (${['', 'Foundational', 'Notable', 'Significant', 'Severe', 'Critical'][draft.severity]})
Size: ${draft.size}

PROPOSED TITLE:
${draft.title}

WHAT HAPPENED:
${draft.what_happened}

WHY IT MATTERS:
${draft.why_it_matters}

TAGS:
Preamble: ${draft.preamble_tags.join(', ')}
Institutions: ${draft.institution_tags.join(', ')}
Categories: ${draft.category_tags.join(', ')}

DRAFT NOTES FROM CLAUDE:
${draft.draft_notes}

─── STRUCTURED JSON (copy to publish) ───
${structuredDraft}
        `.trim()

        await supabase
          .from('submissions')
          .update({
            status: 'Approved',
            proposed_title: draft.title,
            proposed_date: draft.date,
            reviewer_notes: reviewerNotes,
          })
          .eq('id', submission.id)

        results.approved++
        results.records.push({
          id: submission.id,
          title: draft.title,
          status: 'Approved',
          relevance_score: draft.relevance_score,
        })
      }

      // Rate limit: 1 second between Claude calls
      await new Promise(resolve => setTimeout(resolve, 1000))

    } catch (err) {
      console.error(`Draft failed for submission ${submission.id}:`, err)

      // On error, leave as Triage so it gets picked up next run
      await supabase
        .from('submissions')
        .update({
          reviewer_notes: `Draft error: ${err instanceof Error ? err.message : 'Unknown error'}. Will retry next run.`,
        })
        .eq('id', submission.id)

      results.errors++
    }
  }

  return NextResponse.json(results)
}

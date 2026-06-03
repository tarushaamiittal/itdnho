import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { isCronAuthorised } from '@/lib/auth'
export async function GET(req: NextRequest) { return handler(req) }
export async function POST(req: NextRequest) { return handler(req) }
async function handler(req: NextRequest) {
  if (!isCronAuthorised(req)) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const pending = await query(`SELECT * FROM submissions WHERE status = 'PendingPublish' AND publish_after IS NOT NULL AND publish_after <= NOW() ORDER BY publish_after ASC LIMIT 20`)
  if (!pending.length) return NextResponse.json({ message: 'Nothing ready', published: 0 })
  const results = { found: pending.length, published: 0, errors: 0 }
  for (const s of pending as any[]) {
    try {
      const d = typeof s.claude_draft === 'string' ? JSON.parse(s.claude_draft) : s.claude_draft
      if (!d) { await query(`UPDATE submissions SET status='Approved' WHERE id=$1`, [s.id]); results.errors++; continue }
      const [record] = await query(`INSERT INTO records (date_start,title,what_happened,why_it_matters,preamble_tags,institution_tags,category_tags,severity,size,confidence,sources,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'Published') RETURNING id`, [d.date||s.proposed_date,d.title||s.proposed_title,d.what_happened||s.proposed_summary,d.why_it_matters||'',d.preamble_tags||[],d.institution_tags||[],d.category_tags||[],d.severity||3,d.size||'major',d.confidence||'High',JSON.stringify((s.source_urls||[]).map((url: string)=>({title:'Source',url,pub:url})))])
      await query(`UPDATE submissions SET status='Published', reviewer_notes=reviewer_notes||$1 WHERE id=$2`, [`\n\nAuto-published → Record ${record.id}`, s.id])
      results.published++
    } catch { results.errors++ }
  }
  return NextResponse.json(results)
}

import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, date, what, why, sources, email } = body
    if (!title || !date || !what) return NextResponse.json({ error: 'Title, date and summary required' }, { status: 400 })
    const sourceUrls = sources ? sources.split('\n').map((s: string) => s.trim()).filter(Boolean) : []
    await query(`INSERT INTO submissions (proposed_title, proposed_date, proposed_summary, source_urls, submitter_email, ingest_type, status) VALUES ($1,$2,$3,$4,$5,'human','Submitted')`, [title, date, `${what}\n\nWhy it matters: ${why||''}`, sourceUrls, email||null])
    return NextResponse.json({ success: true })
  } catch (err) { return NextResponse.json({ error: 'Submission failed' }, { status: 500 }) }
}

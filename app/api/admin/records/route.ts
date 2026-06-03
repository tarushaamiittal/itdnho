import { NextRequest, NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(req: NextRequest) {
  const admin = await getAdminFromRequest(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const records = await query('SELECT * FROM records ORDER BY date_start DESC')
  return NextResponse.json(records)
}

export async function POST(req: NextRequest) {
  const admin = await getAdminFromRequest(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const body = await req.json()
  const [record] = await query(
    `INSERT INTO records (date_start, title, what_happened, why_it_matters,
     preamble_tags, institution_tags, category_tags, severity, size, confidence, sources, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'Published') RETURNING *`,
    [body.date_start, body.title, body.what_happened, body.why_it_matters,
     body.preamble_tags, body.institution_tags, body.category_tags,
     body.severity || 3, body.size || 'major', body.confidence || 'High',
     JSON.stringify(body.sources || [])]
  )
  return NextResponse.json(record)
}

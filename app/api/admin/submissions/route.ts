import { NextRequest, NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(req: NextRequest) {
  const admin = await getAdminFromRequest(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || 'Approved'
  const submissions = await query(
    'SELECT * FROM submissions WHERE status = $1 ORDER BY created_at DESC LIMIT 100',
    [status]
  )
  return NextResponse.json(submissions)
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminFromRequest(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { id, status, reviewer_notes } = await req.json()
  await query(
    'UPDATE submissions SET status = $1, reviewer_notes = $2 WHERE id = $3',
    [status, reviewer_notes, id]
  )
  return NextResponse.json({ success: true })
}

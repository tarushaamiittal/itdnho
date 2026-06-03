import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminCredentials, signToken, setAdminCookie } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()
  const valid = await verifyAdminCredentials(email, password)
  if (!valid) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }
  const token = await signToken(email)
  setAdminCookie(token)
  return NextResponse.json({ success: true })
}

import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { query } from './db'
const SECRET = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'dev-secret-change-in-production')
const COOKIE = 'itdnho_admin'
export async function signToken(email: string) {
  return new SignJWT({ email, is_admin: true }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('7d').sign(SECRET)
}
export async function verifyToken(token: string) {
  try { const { payload } = await jwtVerify(token, SECRET); return payload } catch { return null }
}
export async function getAdminFromRequest(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value
  if (!token) return null
  return verifyToken(token)
}
export async function verifyAdminCredentials(email: string, password: string) {
  const admin = await queryOne<{ password_hash: string }>('SELECT password_hash FROM admins WHERE email = $1', [email])
  if (!admin) return false
  return bcrypt.compare(password, admin.password_hash)
}
export function setAdminCookie(token: string) {
  cookies().set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 60*60*24*7, path: '/' })
}
export function isCronAuthorised(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header = req.headers.get('x-cron-secret') || req.headers.get('authorization')?.replace('Bearer ', '')
  return header === secret
}

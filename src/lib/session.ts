import { cookies } from 'next/headers'
import { createHmac, timingSafeEqual } from 'crypto'
import { prisma } from './db'

// ─── Signierte Sitzungs-Cookies (HMAC, ohne externe Abhängigkeiten) ───────────
// Payload (Base64url(JSON)) + "." + HMAC-Signatur. Die eigentliche Prüfung läuft
// serverseitig (Node-Runtime); die Middleware macht nur eine grobe Vorprüfung.

export const SESSION_COOKIE = 'laemu_team_session'
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 Tage

type SessionPayload = { userId: string; exp: number }

function secret(): string {
  return process.env.SESSION_SECRET || 'insecure-dev-secret-change-me'
}

function sign(data: string): string {
  return createHmac('sha256', secret()).update(data).digest('base64url')
}

function encode(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${sign(body)}`
}

export function decodeToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const expected = sign(body)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as SessionPayload
    if (!payload.userId || !payload.exp || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

export function createSessionCookie(userId: string) {
  const token = encode({ userId, exp: Date.now() + MAX_AGE_SECONDS * 1000 })
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  })
}

export function destroySessionCookie() {
  cookies().delete(SESSION_COOKIE)
}

export type AuthUser = {
  id: string
  email: string
  name: string
  role: string
}

// Liest die aktuelle Sitzung und lädt den Team-Nutzer (oder null).
export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value
  const payload = decodeToken(token)
  if (!payload) return null
  const user = await prisma.teamUser.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, role: true, active: true },
  })
  if (!user || !user.active) return null
  return { id: user.id, email: user.email, name: user.name, role: user.role }
}

export function isAdmin(user: AuthUser | null): boolean {
  return user?.role === 'ADMIN'
}

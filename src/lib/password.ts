import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'

// Passwort-Hashing mit scrypt aus der Node-Standardbibliothek — keine nativen
// Abhängigkeiten nötig. Format: scrypt$<salt-hex>$<hash-hex>.

const KEYLEN = 64

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, KEYLEN).toString('hex')
  return `scrypt$${salt}$${derived}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  const [, salt, hashHex] = parts
  const expected = Buffer.from(hashHex, 'hex')
  const derived = scryptSync(password, salt, KEYLEN)
  if (expected.length !== derived.length) return false
  return timingSafeEqual(expected, derived)
}

import { redirect } from 'next/navigation'
import { getCurrentUser, type AuthUser } from './session'

// Stellt sicher, dass ein angemeldeter Team-Nutzer vorhanden ist — sonst
// Weiterleitung zum Login. Für den Einsatz in Server Actions & Komponenten.
export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

// Nur Administratoren dürfen fortfahren (z. B. Team-Konten verwalten).
export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser()
  if (user.role !== 'ADMIN') redirect('/admin')
  return user
}

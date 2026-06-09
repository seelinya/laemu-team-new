'use server'

import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { verifyPassword } from '@/lib/password'
import { createSessionCookie, destroySessionCookie } from '@/lib/session'

export async function loginAction(_prev: { error?: string } | undefined, formData: FormData) {
  const email = String(formData.get('email') || '').trim().toLowerCase()
  const password = String(formData.get('password') || '')
  const next = String(formData.get('next') || '/admin')

  if (!email || !password) {
    return { error: 'Bitte E-Mail und Passwort eingeben.' }
  }

  const user = await prisma.teamUser.findUnique({ where: { email } })
  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
    return { error: 'E-Mail oder Passwort ist falsch.' }
  }

  createSessionCookie(user.id)
  redirect(next.startsWith('/') ? next : '/admin')
}

export async function logoutAction() {
  destroySessionCookie()
  redirect('/login')
}

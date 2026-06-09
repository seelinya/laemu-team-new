'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/guard'
import { hashPassword } from '@/lib/password'
import { TEAM_ROLES } from '@/lib/constants'

export async function createTeamUser(formData: FormData) {
  await requireAdmin()
  const email = String(formData.get('email') || '').trim().toLowerCase()
  const name = String(formData.get('name') || '').trim()
  const password = String(formData.get('password') || '')
  const role = String(formData.get('role') || 'EDITOR')
  if (!email || !name || password.length < 6 || !TEAM_ROLES.includes(role as never)) return
  const existing = await prisma.teamUser.findUnique({ where: { email } })
  if (existing) return
  await prisma.teamUser.create({
    data: { email, name, role, passwordHash: hashPassword(password) },
  })
  revalidatePath('/admin/team')
}

export async function updateTeamUser(formData: FormData) {
  await requireAdmin()
  const id = String(formData.get('id'))
  const name = String(formData.get('name') || '').trim()
  const role = String(formData.get('role') || 'EDITOR')
  const active = formData.get('active') === 'on'
  if (!id || !name || !TEAM_ROLES.includes(role as never)) return
  await prisma.teamUser.update({ where: { id }, data: { name, role, active } })
  revalidatePath('/admin/team')
}

export async function resetPassword(formData: FormData) {
  await requireAdmin()
  const id = String(formData.get('id'))
  const password = String(formData.get('password') || '')
  if (!id || password.length < 6) return
  await prisma.teamUser.update({ where: { id }, data: { passwordHash: hashPassword(password) } })
  revalidatePath('/admin/team')
}

export async function deleteTeamUser(formData: FormData) {
  const admin = await requireAdmin()
  const id = String(formData.get('id'))
  if (!id || id === admin.id) return // sich selbst nicht löschen
  await prisma.teamUser.delete({ where: { id } })
  revalidatePath('/admin/team')
}

'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireUser } from '@/lib/guard'

export async function createTeacher(formData: FormData) {
  await requireUser()
  const name = String(formData.get('name') || '').trim()
  if (!name) return
  await prisma.teacher.create({
    data: {
      name,
      role: String(formData.get('role') || '').trim() || null,
      bio: String(formData.get('bio') || '').trim() || null,
      imageUrl: String(formData.get('imageUrl') || '').trim() || null,
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  revalidatePath('/admin/lehrpersonen')
}

export async function updateTeacher(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const name = String(formData.get('name') || '').trim()
  if (!id || !name) return
  await prisma.teacher.update({
    where: { id },
    data: {
      name,
      role: String(formData.get('role') || '').trim() || null,
      bio: String(formData.get('bio') || '').trim() || null,
      imageUrl: String(formData.get('imageUrl') || '').trim() || null,
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  revalidatePath('/admin/lehrpersonen')
}

export async function deleteTeacher(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  if (!id) return
  await prisma.teacher.delete({ where: { id } })
  revalidatePath('/admin/lehrpersonen')
}

'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { slugify } from '@/lib/slug'
import { requireUser } from '@/lib/guard'

export async function createInstrument(formData: FormData) {
  await requireUser()
  const label = String(formData.get('label') || '').trim()
  if (!label) return
  const slug = slugify(String(formData.get('slug') || '') || label)
  const emoji = String(formData.get('emoji') || '🎵').trim() || '🎵'
  const sortOrder = Number(formData.get('sortOrder') || 0)
  await prisma.instrument.create({ data: { label, slug, emoji, sortOrder } })
  revalidatePath('/admin/instrumente')
}

export async function updateInstrument(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const label = String(formData.get('label') || '').trim()
  if (!id || !label) return
  await prisma.instrument.update({
    where: { id },
    data: {
      label,
      slug: slugify(String(formData.get('slug') || '') || label),
      emoji: String(formData.get('emoji') || '🎵').trim() || '🎵',
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  revalidatePath('/admin/instrumente')
}

export async function deleteInstrument(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  if (!id) return
  await prisma.instrument.delete({ where: { id } })
  revalidatePath('/admin/instrumente')
}

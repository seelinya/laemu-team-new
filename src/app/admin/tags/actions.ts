'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireUser } from '@/lib/guard'
import { TAG_CATEGORIES } from '@/lib/constants'

export async function createTag(formData: FormData) {
  await requireUser()
  const name = String(formData.get('name') || '').trim()
  const category = String(formData.get('category') || 'CUSTOM')
  if (!name || !TAG_CATEGORIES.includes(category as never)) return
  await prisma.tag.upsert({
    where: { category_name: { category, name } },
    update: {},
    create: { name, category, sortOrder: Number(formData.get('sortOrder') || 0) },
  })
  revalidatePath('/admin/tags')
}

export async function deleteTag(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  if (!id) return
  await prisma.tag.delete({ where: { id } })
  revalidatePath('/admin/tags')
}

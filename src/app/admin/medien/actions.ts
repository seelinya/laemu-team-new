'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireUser } from '@/lib/guard'
import { storeFile, deleteStoredFile } from '@/lib/storage'

export async function uploadMedia(formData: FormData) {
  const user = await requireUser()
  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0)
  const title = String(formData.get('title') || '').trim()
  for (const file of files) {
    const stored = await storeFile(file)
    await prisma.mediaAsset.create({
      data: {
        type: stored.kind,
        title: title || file.name,
        filename: stored.filename,
        url: stored.url,
        mimeType: stored.mimeType,
        size: stored.size,
        uploadedById: user.id,
      },
    })
  }
  revalidatePath('/admin/medien')
}

export async function deleteMedia(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  if (!id) return
  const asset = await prisma.mediaAsset.findUnique({ where: { id } })
  if (!asset) return
  await deleteStoredFile(asset.url)
  await prisma.mediaAsset.delete({ where: { id } })
  revalidatePath('/admin/medien')
}

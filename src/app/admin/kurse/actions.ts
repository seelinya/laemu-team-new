'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireUser } from '@/lib/guard'
import { slugify } from '@/lib/slug'

// ─── Kurs ─────────────────────────────────────────────────────────────────────

export async function createCourse(formData: FormData) {
  await requireUser()
  const title = String(formData.get('title') || '').trim()
  const instrumentId = String(formData.get('instrumentId') || '')
  if (!title || !instrumentId) return
  const course = await prisma.course.create({
    data: {
      title,
      instrumentId,
      slug: slugify(String(formData.get('slug') || '') || title),
      level: String(formData.get('level') || 'Starter'),
      emoji: String(formData.get('emoji') || '🎵').trim() || '🎵',
      teacherName: String(formData.get('teacherName') || '').trim(),
      teacherId: String(formData.get('teacherId') || '') || null,
      description: String(formData.get('description') || '').trim() || null,
      published: formData.get('published') === 'on',
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  redirect(`/admin/kurse/${course.id}`)
}

export async function updateCourse(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const title = String(formData.get('title') || '').trim()
  if (!id || !title) return
  await prisma.course.update({
    where: { id },
    data: {
      title,
      instrumentId: String(formData.get('instrumentId') || ''),
      slug: slugify(String(formData.get('slug') || '') || title),
      level: String(formData.get('level') || 'Starter'),
      emoji: String(formData.get('emoji') || '🎵').trim() || '🎵',
      teacherName: String(formData.get('teacherName') || '').trim(),
      teacherId: String(formData.get('teacherId') || '') || null,
      description: String(formData.get('description') || '').trim() || null,
      published: formData.get('published') === 'on',
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  revalidatePath(`/admin/kurse/${id}`)
  revalidatePath('/admin/kurse')
}

export async function deleteCourse(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  if (!id) return
  await prisma.course.delete({ where: { id } })
  revalidatePath('/admin/kurse')
  redirect('/admin/kurse')
}

// ─── Modul ────────────────────────────────────────────────────────────────────

export async function createModule(formData: FormData) {
  await requireUser()
  const courseId = String(formData.get('courseId') || '')
  const title = String(formData.get('title') || '').trim()
  if (!courseId || !title) return
  const count = await prisma.module.count({ where: { courseId } })
  await prisma.module.create({
    data: {
      courseId,
      title,
      slug: slugify(String(formData.get('slug') || '') || title),
      defaultStatus: String(formData.get('defaultStatus') || 'not-started'),
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/kurse/${courseId}`)
}

export async function updateModule(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const courseId = String(formData.get('courseId') || '')
  const title = String(formData.get('title') || '').trim()
  if (!id || !title) return
  await prisma.module.update({
    where: { id },
    data: {
      title,
      slug: slugify(String(formData.get('slug') || '') || title),
      defaultStatus: String(formData.get('defaultStatus') || 'not-started'),
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  revalidatePath(`/admin/kurse/${courseId}`)
}

export async function deleteModule(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const courseId = String(formData.get('courseId') || '')
  if (!id) return
  await prisma.module.delete({ where: { id } })
  revalidatePath(`/admin/kurse/${courseId}`)
}

// ─── Lektion ──────────────────────────────────────────────────────────────────

export async function createLesson(formData: FormData) {
  await requireUser()
  const moduleId = String(formData.get('moduleId') || '')
  const courseId = String(formData.get('courseId') || '')
  const title = String(formData.get('title') || '').trim()
  if (!moduleId || !title) return
  const count = await prisma.lesson.count({ where: { moduleId } })
  await prisma.lesson.create({
    data: {
      moduleId,
      title,
      slug: slugify(String(formData.get('slug') || '') || title),
      duration: String(formData.get('duration') || '').trim(),
      type: String(formData.get('type') || 'video'),
      videoUrl: String(formData.get('videoUrl') || '').trim() || null,
      pdfUrl: String(formData.get('pdfUrl') || '').trim() || null,
      textContent: String(formData.get('textContent') || '').trim() || null,
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/kurse/${courseId}`)
}

export async function updateLesson(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const courseId = String(formData.get('courseId') || '')
  const title = String(formData.get('title') || '').trim()
  if (!id || !title) return
  await prisma.lesson.update({
    where: { id },
    data: {
      title,
      slug: slugify(String(formData.get('slug') || '') || title),
      duration: String(formData.get('duration') || '').trim(),
      type: String(formData.get('type') || 'video'),
      videoUrl: String(formData.get('videoUrl') || '').trim() || null,
      pdfUrl: String(formData.get('pdfUrl') || '').trim() || null,
      textContent: String(formData.get('textContent') || '').trim() || null,
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  revalidatePath(`/admin/kurse/${courseId}`)
}

export async function deleteLesson(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const courseId = String(formData.get('courseId') || '')
  if (!id) return
  await prisma.lesson.delete({ where: { id } })
  revalidatePath(`/admin/kurse/${courseId}`)
}

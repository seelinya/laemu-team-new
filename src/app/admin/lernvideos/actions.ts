'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireUser } from '@/lib/guard'
import { stringify, textToArray } from '@/lib/json'
import { PLAN_LABELS } from '@/lib/constants'

// Sammelt Tag-Werte aus Checkboxen + einem optionalen Freitextfeld.
function collectTags(formData: FormData, field: string): string[] {
  const checked = formData.getAll(field).map((v) => String(v)).filter(Boolean)
  const extra = textToArray(String(formData.get(`${field}Extra`) || ''))
  return Array.from(new Set([...checked, ...extra]))
}

function autoTagsFor(instrumentLabel: string, plan: string, taktart: string): string[] {
  const tags = [instrumentLabel, PLAN_LABELS[plan] ?? plan]
  if (taktart) tags.push(taktart)
  return Array.from(new Set(tags.filter(Boolean)))
}

function pieceDataFromForm(formData: FormData) {
  const instrumentLabel = String(formData.get('instrumentLabel') || '').trim()
  const plan = String(formData.get('plan') || 'free')
  const taktart = String(formData.get('taktart') || '').trim()
  const yearRaw = String(formData.get('year') || '').trim()
  return {
    title: String(formData.get('title') || '').trim(),
    artist: String(formData.get('artist') || '').trim(),
    composer: String(formData.get('composer') || '').trim(),
    year: yearRaw ? Number(yearRaw) : null,
    instrumentLabel,
    formation: String(formData.get('formation') || '').trim(),
    meter: String(formData.get('meter') || '').trim() || null,
    taktart: taktart || null,
    difficultyNum: Number(formData.get('difficultyNum') || 1),
    level: Number(formData.get('level') || 1),
    stufen: Number(formData.get('stufen') || 1),
    artDesStueckes: String(formData.get('artDesStueckes') || 'volkstuemlich'),
    plan,
    styleTags: stringify(collectTags(formData, 'styleTags')),
    melodieTags: stringify(collectTags(formData, 'melodieTags')),
    autoTags: stringify(autoTagsFor(instrumentLabel, plan, taktart)),
    formations: stringify(textToArray(String(formData.get('formations') || ''))),
    notesAvailable: stringify({
      violinschluessel: formData.get('notesViolin') === 'on',
      griffschrift: formData.get('notesGriff') === 'on',
    }),
    imageUrl: String(formData.get('imageUrl') || '').trim() || null,
    price: Number(formData.get('price') || 0),
    intro: String(formData.get('intro') || '').trim() || null,
    hasMixer: formData.get('hasMixer') === 'on',
    masterVideoType: String(formData.get('masterVideoType') || 'laemu'),
    masterVideoUrl: String(formData.get('masterVideoUrl') || '').trim() || null,
    introVideoLabel: String(formData.get('introVideoLabel') || '').trim() || null,
    introVideoDuration: String(formData.get('introVideoDuration') || '').trim() || null,
    introVideoUrl: String(formData.get('introVideoUrl') || '').trim() || null,
    published: formData.get('published') === 'on',
    sortOrder: Number(formData.get('sortOrder') || 0),
  }
}

// ─── Stück ────────────────────────────────────────────────────────────────────

export async function createLernvideo(formData: FormData) {
  await requireUser()
  const data = pieceDataFromForm(formData)
  if (!data.title) return
  const created = await prisma.lernvideo.create({ data })
  redirect(`/admin/lernvideos/${created.id}`)
}

export async function updateLernvideo(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const data = pieceDataFromForm(formData)
  if (!id || !data.title) return
  await prisma.lernvideo.update({ where: { id }, data })
  revalidatePath(`/admin/lernvideos/${id}`)
  revalidatePath('/admin/lernvideos')
}

export async function deleteLernvideo(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  if (!id) return
  await prisma.lernvideo.delete({ where: { id } })
  revalidatePath('/admin/lernvideos')
  redirect('/admin/lernvideos')
}

// ─── Stimmen-Sektion ──────────────────────────────────────────────────────────

export async function createSection(formData: FormData) {
  await requireUser()
  const lernvideoId = String(formData.get('lernvideoId') || '')
  const label = String(formData.get('label') || '').trim()
  if (!lernvideoId || !label) return
  const count = await prisma.stimmeSection.count({ where: { lernvideoId } })
  await prisma.stimmeSection.create({
    data: {
      lernvideoId,
      label,
      instrument: String(formData.get('instrument') || '').trim(),
      color: String(formData.get('color') || '#C4973A'),
      hasLaemuPlayer: formData.get('hasLaemuPlayer') === 'on',
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function updateSection(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const lernvideoId = String(formData.get('lernvideoId') || '')
  if (!id) return
  await prisma.stimmeSection.update({
    where: { id },
    data: {
      label: String(formData.get('label') || '').trim(),
      instrument: String(formData.get('instrument') || '').trim(),
      color: String(formData.get('color') || '#C4973A'),
      hasLaemuPlayer: formData.get('hasLaemuPlayer') === 'on',
      sortOrder: Number(formData.get('sortOrder') || 0),
    },
  })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function deleteSection(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const lernvideoId = String(formData.get('lernvideoId') || '')
  if (!id) return
  await prisma.stimmeSection.delete({ where: { id } })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

// ─── Stimmen-Video / Noten / Audio (Kinder einer Sektion) ─────────────────────

export async function createStimmeVideo(formData: FormData) {
  await requireUser()
  const sectionId = String(formData.get('sectionId') || '')
  const lernvideoId = String(formData.get('lernvideoId') || '')
  const label = String(formData.get('label') || '').trim()
  if (!sectionId || !label) return
  const count = await prisma.stimmeVideo.count({ where: { sectionId } })
  await prisma.stimmeVideo.create({
    data: {
      sectionId,
      label,
      duration: String(formData.get('duration') || '').trim(),
      videoUrl: String(formData.get('videoUrl') || '').trim() || null,
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function deleteStimmeVideo(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const lernvideoId = String(formData.get('lernvideoId') || '')
  if (!id) return
  await prisma.stimmeVideo.delete({ where: { id } })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function createNoten(formData: FormData) {
  await requireUser()
  const sectionId = String(formData.get('sectionId') || '')
  const lernvideoId = String(formData.get('lernvideoId') || '')
  const label = String(formData.get('label') || '').trim()
  if (!sectionId || !label) return
  const count = await prisma.noten.count({ where: { sectionId } })
  await prisma.noten.create({
    data: {
      sectionId,
      label,
      notenKey: String(formData.get('notenKey') || '').trim(),
      price: Number(formData.get('price') || 0),
      pdfUrl: String(formData.get('pdfUrl') || '').trim() || null,
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function deleteNoten(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const lernvideoId = String(formData.get('lernvideoId') || '')
  if (!id) return
  await prisma.noten.delete({ where: { id } })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function createAudio(formData: FormData) {
  await requireUser()
  const sectionId = String(formData.get('sectionId') || '')
  const lernvideoId = String(formData.get('lernvideoId') || '')
  const label = String(formData.get('label') || '').trim()
  if (!sectionId || !label) return
  const count = await prisma.audioSample.count({ where: { sectionId } })
  await prisma.audioSample.create({
    data: {
      sectionId,
      label,
      duration: String(formData.get('duration') || '').trim(),
      type: String(formData.get('type') || 'audio'),
      url: String(formData.get('url') || '').trim() || null,
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function deleteAudio(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const lernvideoId = String(formData.get('lernvideoId') || '')
  if (!id) return
  await prisma.audioSample.delete({ where: { id } })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

// ─── Mixer: Musiker & Stimmen ─────────────────────────────────────────────────

export async function createMixerMusician(formData: FormData) {
  await requireUser()
  const lernvideoId = String(formData.get('lernvideoId') || '')
  const name = String(formData.get('name') || '').trim()
  if (!lernvideoId || !name) return
  const count = await prisma.mixerMusician.count({ where: { lernvideoId } })
  await prisma.mixerMusician.create({
    data: {
      lernvideoId,
      name,
      voice: String(formData.get('voice') || '').trim(),
      instrument: String(formData.get('instrument') || '').trim(),
      singing: String(formData.get('singing') || '').trim() || null,
      volume: Number(formData.get('volume') || 80),
      muted: formData.get('muted') === 'on',
      color: String(formData.get('color') || '#C4973A'),
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function deleteMixerMusician(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const lernvideoId = String(formData.get('lernvideoId') || '')
  if (!id) return
  await prisma.mixerMusician.delete({ where: { id } })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function createVoice(formData: FormData) {
  await requireUser()
  const lernvideoId = String(formData.get('lernvideoId') || '')
  const label = String(formData.get('label') || '').trim()
  if (!lernvideoId || !label) return
  const count = await prisma.voice.count({ where: { lernvideoId } })
  await prisma.voice.create({
    data: {
      lernvideoId,
      label,
      volume: Number(formData.get('volume') || 80),
      muted: formData.get('muted') === 'on',
      color: String(formData.get('color') || '#C4973A'),
      sortOrder: count,
    },
  })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

export async function deleteVoice(formData: FormData) {
  await requireUser()
  const id = String(formData.get('id'))
  const lernvideoId = String(formData.get('lernvideoId') || '')
  if (!id) return
  await prisma.voice.delete({ where: { id } })
  revalidatePath(`/admin/lernvideos/${lernvideoId}`)
}

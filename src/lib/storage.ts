import { mkdir, writeFile, unlink } from 'fs/promises'
import path from 'path'
import { randomBytes } from 'crypto'

// ─── Datei-Storage ────────────────────────────────────────────────────────────
// Speichert hochgeladene Medien lokal unter /public/uploads. Über diese
// Abstraktion lässt sich später ohne Änderungen am UI-Code z. B. auf S3/Blob
// umstellen.

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')

export type MediaKind = 'IMAGE' | 'VIDEO' | 'PDF' | 'AUDIO' | 'OTHER'

export function kindFromMime(mime: string): MediaKind {
  if (mime.startsWith('image/')) return 'IMAGE'
  if (mime.startsWith('video/')) return 'VIDEO'
  if (mime.startsWith('audio/')) return 'AUDIO'
  if (mime === 'application/pdf') return 'PDF'
  return 'OTHER'
}

function safeName(original: string): string {
  const ext = path.extname(original).toLowerCase().slice(0, 12)
  const base = path
    .basename(original, path.extname(original))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  const rand = randomBytes(4).toString('hex')
  return `${base || 'datei'}-${Date.now()}-${rand}${ext}`
}

export type StoredFile = {
  filename: string
  url: string
  size: number
  mimeType: string
  kind: MediaKind
}

// Schreibt einen hochgeladenen File ins Upload-Verzeichnis und gibt die
// öffentlich erreichbare URL zurück.
export async function storeFile(file: File): Promise<StoredFile> {
  await mkdir(UPLOAD_DIR, { recursive: true })
  const filename = safeName(file.name || 'datei')
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(path.join(UPLOAD_DIR, filename), buffer)
  return {
    filename,
    url: `/uploads/${filename}`,
    size: buffer.length,
    mimeType: file.type || 'application/octet-stream',
    kind: kindFromMime(file.type || ''),
  }
}

// Löscht eine zuvor gespeicherte lokale Datei (best effort).
export async function deleteStoredFile(url: string): Promise<void> {
  if (!url.startsWith('/uploads/')) return
  const filename = url.replace('/uploads/', '')
  try {
    await unlink(path.join(UPLOAD_DIR, filename))
  } catch {
    // Datei evtl. schon weg — ignorieren.
  }
}

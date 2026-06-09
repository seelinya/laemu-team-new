/* eslint-disable @next/next/no-img-element */
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton, DeleteButton } from '@/components/admin/ui'
import { CopyButton } from '@/components/admin/CopyButton'
import { uploadMedia, deleteMedia } from './actions'

export const dynamic = 'force-dynamic'

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const typeIcon: Record<string, string> = { IMAGE: '🖼️', VIDEO: '🎬', PDF: '📄', AUDIO: '🎵', OTHER: '📁' }

export default async function MedienPage() {
  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: 'desc' },
    include: { uploadedBy: { select: { name: true } } },
  })

  return (
    <div>
      <PageHeader
        title="Medien-Bibliothek"
        subtitle="Bilder, Videos, PDFs und Audio hochladen. Die URL kann in Kursen, Lektionen und Lernvideos eingefügt werden."
      />

      <form action={uploadMedia} className="card p-5 mb-6 grid grid-cols-1 md:grid-cols-[1fr_2fr_auto] gap-3 items-end">
        <div>
          <label className="field-label">Titel (optional)</label>
          <input name="title" placeholder="Beschreibung" className="field-input" />
        </div>
        <div>
          <label className="field-label">Dateien *</label>
          <input
            name="files"
            type="file"
            multiple
            required
            accept="image/*,video/*,audio/*,application/pdf"
            className="field-input file:mr-3 file:border-0 file:bg-dark file:text-white file:px-3 file:py-1 file:text-xs"
          />
        </div>
        <SubmitButton pendingLabel="Lädt hoch…">↑ Hochladen</SubmitButton>
      </form>

      {assets.length === 0 ? (
        <p className="card p-5 font-sans text-sm text-text-secondary">Noch keine Medien hochgeladen.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {assets.map((a) => (
            <div key={a.id} className="card overflow-hidden">
              <div className="aspect-video bg-border/30 flex items-center justify-center overflow-hidden">
                {a.type === 'IMAGE' ? (
                  <img src={a.url} alt={a.title} className="w-full h-full object-cover" />
                ) : a.type === 'VIDEO' ? (
                  <video src={a.url} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">{typeIcon[a.type] ?? '📁'}</span>
                )}
              </div>
              <div className="p-3">
                <p className="font-sans text-xs font-semibold text-dark truncate" title={a.title}>
                  {typeIcon[a.type]} {a.title || a.filename}
                </p>
                <p className="font-sans text-[11px] text-text-secondary mt-0.5">
                  {a.type} · {fmtSize(a.size)}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <CopyButton value={a.url} />
                  <form action={deleteMedia}>
                    <input type="hidden" name="id" value={a.id} />
                    <DeleteButton label="Löschen" className="font-sans text-[11px] text-red-700 hover:underline" confirm={`"${a.title || a.filename}" löschen?`} />
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

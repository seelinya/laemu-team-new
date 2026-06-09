/* eslint-disable @next/next/no-img-element */
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton, DeleteButton } from '@/components/admin/ui'
import { LernvideoFields } from '@/components/admin/LernvideoFields'
import { parseStringArray, parseObject } from '@/lib/json'
import {
  updateLernvideo, deleteLernvideo,
  createSection, updateSection, deleteSection,
  createStimmeVideo, deleteStimmeVideo,
  createNoten, deleteNoten,
  createAudio, deleteAudio,
  createMixerMusician, deleteMixerMusician,
  createVoice, deleteVoice,
} from '../actions'

export const dynamic = 'force-dynamic'

export default async function LernvideoEditPage({ params }: { params: { id: string } }) {
  const [piece, tags] = await Promise.all([
    prisma.lernvideo.findUnique({
      where: { id: params.id },
      include: {
        stimmenSections: {
          orderBy: { sortOrder: 'asc' },
          include: {
            videos: { orderBy: { sortOrder: 'asc' } },
            noten: { orderBy: { sortOrder: 'asc' } },
            audioSamples: { orderBy: { sortOrder: 'asc' } },
          },
        },
        mixerMusicians: { orderBy: { sortOrder: 'asc' } },
        voices: { orderBy: { sortOrder: 'asc' } },
      },
    }),
    prisma.tag.findMany({ where: { category: { in: ['STYLE', 'MELODIE'] } }, orderBy: { name: 'asc' } }),
  ])

  if (!piece) notFound()

  const styleVocab = tags.filter((t) => t.category === 'STYLE').map((t) => t.name)
  const melodieVocab = tags.filter((t) => t.category === 'MELODIE').map((t) => t.name)
  const selectedStyle = parseStringArray(piece.styleTags)
  const selectedMelodie = parseStringArray(piece.melodieTags)
  const formationsText = parseStringArray(piece.formations).join(', ')
  const notes = parseObject(piece.notesAvailable, { violinschluessel: false, griffschrift: false })
  const lid = piece.id

  return (
    <div>
      <PageHeader
        title={piece.title}
        subtitle={`${piece.artist || '—'} · ${piece.instrumentLabel || '—'}`}
        back={{ href: '/admin/lernvideos', label: 'Zurück zur Datenbank' }}
      />

      {/* Metadaten */}
      <details className="card mb-6" open>
        <summary className="cursor-pointer px-5 py-3 font-heading font-bold text-dark">Metadaten & Tags</summary>
        <form action={updateLernvideo} className="p-5 pt-0">
          <input type="hidden" name="id" value={lid} />
          <LernvideoFields
            piece={piece}
            styleVocab={styleVocab}
            melodieVocab={melodieVocab}
            selectedStyle={selectedStyle}
            selectedMelodie={selectedMelodie}
            formationsText={formationsText}
            notes={notes}
          />
          <div className="mt-6"><SubmitButton>Änderungen speichern</SubmitButton></div>
        </form>
        <form action={deleteLernvideo} className="px-5 pb-5">
          <input type="hidden" name="id" value={lid} />
          <DeleteButton label="Lernvideo löschen" confirm={`"${piece.title}" mit allen Stimmen, Noten und Mixer löschen?`} />
        </form>
      </details>

      {/* Stimmen-Sektionen */}
      <h2 className="font-heading text-xl font-bold text-dark mb-3">Stimmen-Sektionen</h2>
      <div className="space-y-4">
        {piece.stimmenSections.map((s) => (
          <div key={s.id} className="card">
            <div className="px-5 py-3 border-b border-border flex items-center gap-3" style={{ borderLeft: `4px solid ${s.color}` }}>
              <span className="font-heading font-bold text-dark">{s.label}</span>
              <span className="font-sans text-xs text-text-secondary">{s.instrument} · {s.videos.length} Videos · {s.noten.length} Noten · {s.audioSamples.length} Audio {s.hasLaemuPlayer ? '· LAEMU-Player' : ''}</span>
            </div>

            <div className="p-5 space-y-5">
              {/* Sektion bearbeiten */}
              <details>
                <summary className="cursor-pointer font-sans text-sm text-text-secondary hover:text-dark">⚙ Sektion bearbeiten</summary>
                <form action={updateSection} className="mt-3 grid grid-cols-1 md:grid-cols-[1fr_1fr_100px_120px_auto] gap-2 items-end">
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="lernvideoId" value={lid} />
                  <div><label className="field-label">Bezeichnung</label><input name="label" defaultValue={s.label} className="field-input" /></div>
                  <div><label className="field-label">Instrument</label><input name="instrument" defaultValue={s.instrument} className="field-input" /></div>
                  <div><label className="field-label">Farbe</label><input name="color" type="color" defaultValue={s.color} className="field-input h-9 p-1" /></div>
                  <label className="flex items-center gap-1.5 font-sans text-sm pb-2"><input type="checkbox" name="hasLaemuPlayer" defaultChecked={s.hasLaemuPlayer} /> LAEMU-Player</label>
                  <SubmitButton className="btn-secondary">Speichern</SubmitButton>
                </form>
                <form action={deleteSection} className="mt-2">
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="lernvideoId" value={lid} />
                  <DeleteButton label="Sektion löschen" confirm={`Sektion "${s.label}" löschen?`} />
                </form>
              </details>

              {/* Stimmen-Videos */}
              <div>
                <p className="field-label">Lernvideos</p>
                <div className="border border-border divide-y divide-border mb-2">
                  {s.videos.length === 0 && <p className="p-2 font-sans text-xs text-text-secondary">Keine Videos.</p>}
                  {s.videos.map((v) => (
                    <div key={v.id} className="px-3 py-2 flex items-center justify-between gap-2">
                      <span className="font-sans text-sm text-dark">{v.label} <span className="text-text-secondary">· {v.duration || '—'}</span></span>
                      <form action={deleteStimmeVideo}>
                        <input type="hidden" name="id" value={v.id} />
                        <input type="hidden" name="lernvideoId" value={lid} />
                        <DeleteButton label="×" confirm="Video löschen?" className="text-text-secondary hover:text-red-700 font-bold" />
                      </form>
                    </div>
                  ))}
                </div>
                <form action={createStimmeVideo} className="grid grid-cols-1 md:grid-cols-[1fr_120px_1fr_auto] gap-2 items-end">
                  <input type="hidden" name="sectionId" value={s.id} />
                  <input type="hidden" name="lernvideoId" value={lid} />
                  <input name="label" required placeholder="Titel des Lernvideos" className="field-input" />
                  <input name="duration" placeholder="Dauer" className="field-input" />
                  <input name="videoUrl" placeholder="Video-URL" className="field-input" />
                  <SubmitButton pendingLabel="…">+ Video</SubmitButton>
                </form>
              </div>

              {/* Noten */}
              <div>
                <p className="field-label">Noten (PDF)</p>
                <div className="border border-border divide-y divide-border mb-2">
                  {s.noten.length === 0 && <p className="p-2 font-sans text-xs text-text-secondary">Keine Noten.</p>}
                  {s.noten.map((n) => (
                    <div key={n.id} className="px-3 py-2 flex items-center justify-between gap-2">
                      <span className="font-sans text-sm text-dark">📄 {n.label} <span className="text-text-secondary">· {n.notenKey} · CHF {n.price}{n.pdfUrl ? ' · verlinkt' : ' · kein PDF'}</span></span>
                      <form action={deleteNoten}>
                        <input type="hidden" name="id" value={n.id} />
                        <input type="hidden" name="lernvideoId" value={lid} />
                        <DeleteButton label="×" confirm="Noten löschen?" className="text-text-secondary hover:text-red-700 font-bold" />
                      </form>
                    </div>
                  ))}
                </div>
                <form action={createNoten} className="grid grid-cols-1 md:grid-cols-[1fr_120px_90px_1fr_auto] gap-2 items-end">
                  <input type="hidden" name="sectionId" value={s.id} />
                  <input type="hidden" name="lernvideoId" value={lid} />
                  <input name="label" required placeholder="z. B. Violinschlüssel" className="field-input" />
                  <input name="notenKey" placeholder="key (violin)" className="field-input" />
                  <input name="price" type="number" defaultValue={5} placeholder="CHF" className="field-input" />
                  <input name="pdfUrl" placeholder="PDF-URL /uploads/….pdf" className="field-input" />
                  <SubmitButton pendingLabel="…">+ Noten</SubmitButton>
                </form>
              </div>

              {/* Audio */}
              <div>
                <p className="field-label">Audio-Samples</p>
                <div className="border border-border divide-y divide-border mb-2">
                  {s.audioSamples.length === 0 && <p className="p-2 font-sans text-xs text-text-secondary">Keine Audio-Samples.</p>}
                  {s.audioSamples.map((a) => (
                    <div key={a.id} className="px-3 py-2 flex items-center justify-between gap-2">
                      <span className="font-sans text-sm text-dark">🎵 {a.label} <span className="text-text-secondary">· {a.duration || '—'} · {a.type}</span></span>
                      <form action={deleteAudio}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="lernvideoId" value={lid} />
                        <DeleteButton label="×" confirm="Audio löschen?" className="text-text-secondary hover:text-red-700 font-bold" />
                      </form>
                    </div>
                  ))}
                </div>
                <form action={createAudio} className="grid grid-cols-1 md:grid-cols-[1fr_120px_120px_1fr_auto] gap-2 items-end">
                  <input type="hidden" name="sectionId" value={s.id} />
                  <input type="hidden" name="lernvideoId" value={lid} />
                  <input name="label" required placeholder="z. B. Vorspielen — ganzes Stück" className="field-input" />
                  <input name="duration" placeholder="Dauer" className="field-input" />
                  <select name="type" className="field-input"><option value="audio">audio</option><option value="youtube">youtube</option></select>
                  <input name="url" placeholder="URL" className="field-input" />
                  <SubmitButton pendingLabel="…">+ Audio</SubmitButton>
                </form>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sektion hinzufügen */}
      <form action={createSection} className="card p-5 mt-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_100px_120px_auto] gap-3 items-end">
        <input type="hidden" name="lernvideoId" value={lid} />
        <div><label className="field-label">Neue Stimmen-Sektion</label><input name="label" required placeholder="z. B. 1. Stimme Handorgel" className="field-input" /></div>
        <div><label className="field-label">Instrument</label><input name="instrument" placeholder="Handorgel" className="field-input" /></div>
        <div><label className="field-label">Farbe</label><input name="color" type="color" defaultValue="#C4973A" className="field-input h-9 p-1" /></div>
        <label className="flex items-center gap-1.5 font-sans text-sm pb-2"><input type="checkbox" name="hasLaemuPlayer" /> LAEMU-Player</label>
        <SubmitButton pendingLabel="…">+ Sektion</SubmitButton>
      </form>

      {/* Mixer */}
      <h2 className="font-heading text-xl font-bold text-dark mb-3 mt-8">Mixer</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Musiker */}
        <div className="card p-5">
          <h3 className="font-heading font-bold text-dark mb-3">Musiker (Aufnahme)</h3>
          <div className="border border-border divide-y divide-border mb-3">
            {piece.mixerMusicians.length === 0 && <p className="p-2 font-sans text-xs text-text-secondary">Keine Musiker.</p>}
            {piece.mixerMusicians.map((m) => (
              <div key={m.id} className="px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-sans text-sm text-dark flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full inline-block" style={{ background: m.color }} />
                  {m.name} <span className="text-text-secondary">· {m.voice} · {m.instrument} · {m.volume}%{m.muted ? ' · stumm' : ''}</span>
                </span>
                <form action={deleteMixerMusician}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="lernvideoId" value={lid} />
                  <DeleteButton label="×" confirm="Musiker löschen?" className="text-text-secondary hover:text-red-700 font-bold" />
                </form>
              </div>
            ))}
          </div>
          <form action={createMixerMusician} className="grid grid-cols-2 gap-2 items-end">
            <input type="hidden" name="lernvideoId" value={lid} />
            <input name="name" required placeholder="Name *" className="field-input" />
            <input name="voice" placeholder="Stimme (1. Stimme)" className="field-input" />
            <input name="instrument" placeholder="Instrument" className="field-input" />
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <input name="volume" type="number" defaultValue={80} placeholder="Vol" className="field-input" />
              <input name="color" type="color" defaultValue="#C4973A" className="field-input h-9 p-1 w-12" />
            </div>
            <label className="flex items-center gap-1.5 font-sans text-sm"><input type="checkbox" name="muted" /> stumm</label>
            <SubmitButton pendingLabel="…">+ Musiker</SubmitButton>
          </form>
        </div>

        {/* Mixer-Stimmen */}
        <div className="card p-5">
          <h3 className="font-heading font-bold text-dark mb-3">Mixer-Stimmen (Spuren)</h3>
          <div className="border border-border divide-y divide-border mb-3">
            {piece.voices.length === 0 && <p className="p-2 font-sans text-xs text-text-secondary">Keine Spuren.</p>}
            {piece.voices.map((v) => (
              <div key={v.id} className="px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-sans text-sm text-dark flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full inline-block" style={{ background: v.color }} />
                  {v.label} <span className="text-text-secondary">· {v.volume}%{v.muted ? ' · stumm' : ''}</span>
                </span>
                <form action={deleteVoice}>
                  <input type="hidden" name="id" value={v.id} />
                  <input type="hidden" name="lernvideoId" value={lid} />
                  <DeleteButton label="×" confirm="Spur löschen?" className="text-text-secondary hover:text-red-700 font-bold" />
                </form>
              </div>
            ))}
          </div>
          <form action={createVoice} className="grid grid-cols-2 gap-2 items-end">
            <input type="hidden" name="lernvideoId" value={lid} />
            <input name="label" required placeholder="Spur-Name *" className="field-input col-span-2" />
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <input name="volume" type="number" defaultValue={80} placeholder="Vol" className="field-input" />
              <input name="color" type="color" defaultValue="#C4973A" className="field-input h-9 p-1 w-12" />
            </div>
            <label className="flex items-center gap-1.5 font-sans text-sm"><input type="checkbox" name="muted" /> stumm</label>
            <SubmitButton className="btn-secondary col-span-2" pendingLabel="…">+ Spur</SubmitButton>
          </form>
        </div>
      </div>
    </div>
  )
}

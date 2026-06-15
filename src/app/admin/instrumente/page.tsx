import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton, DeleteButton } from '@/components/admin/ui'
import { createInstrument, updateInstrument, deleteInstrument } from './actions'

export const dynamic = 'force-dynamic'

export default async function InstrumentePage() {
  const instrumente = await prisma.instrument.findMany({
    orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
    include: { _count: { select: { courses: true } } },
  })

  return (
    <div>
      <PageHeader title="Instrumente" subtitle="Die Instrumente, nach denen Kurse und Lernvideos gegliedert sind." />

      {/* Neu anlegen */}
      <form action={createInstrument} className="card p-5 mb-6 grid grid-cols-1 md:grid-cols-[80px_1fr_1fr_100px_auto] gap-3 items-end">
        <div>
          <label className="field-label">Emoji</label>
          <input name="emoji" defaultValue="🎵" className="field-input text-center" />
        </div>
        <div>
          <label className="field-label">Bezeichnung *</label>
          <input name="label" required placeholder="z. B. Handorgel" className="field-input" />
        </div>
        <div>
          <label className="field-label">Slug (optional)</label>
          <input name="slug" placeholder="wird automatisch erzeugt" className="field-input" />
        </div>
        <div>
          <label className="field-label">Reihenfolge</label>
          <input name="sortOrder" type="number" defaultValue={instrumente.length} className="field-input" />
        </div>
        <SubmitButton pendingLabel="…">+ Hinzufügen</SubmitButton>
      </form>

      {/* Liste mit Inline-Bearbeitung */}
      <div className="card divide-y divide-border">
        {instrumente.length === 0 && (
          <p className="p-5 font-sans text-sm text-text-secondary">Noch keine Instrumente angelegt.</p>
        )}
        {instrumente.map((inst) => (
          <div key={inst.id} className="p-4 grid grid-cols-1 md:grid-cols-[80px_1fr_1fr_100px_auto_auto] gap-3 items-end">
            <form action={updateInstrument} className="contents">
              <input type="hidden" name="id" value={inst.id} />
              <div>
                <input name="emoji" defaultValue={inst.emoji} className="field-input text-center" />
              </div>
              <div>
                <input name="label" defaultValue={inst.label} className="field-input" />
                <p className="font-sans text-[11px] text-text-secondary mt-1">{inst._count.courses} Kurs(e)</p>
              </div>
              <div>
                <input name="slug" defaultValue={inst.slug} className="field-input font-mono text-xs" />
              </div>
              <div>
                <input name="sortOrder" type="number" defaultValue={inst.sortOrder} className="field-input" />
              </div>
              <SubmitButton className="btn-secondary" pendingLabel="…">Speichern</SubmitButton>
            </form>
            <form action={deleteInstrument}>
              <input type="hidden" name="id" value={inst.id} />
              <DeleteButton confirm={`Instrument "${inst.label}" löschen? Zugehörige Kurse werden mitgelöscht.`} />
            </form>
          </div>
        ))}
      </div>
    </div>
  )
}

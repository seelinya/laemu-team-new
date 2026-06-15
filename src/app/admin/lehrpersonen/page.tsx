/* eslint-disable @next/next/no-img-element */
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton, DeleteButton } from '@/components/admin/ui'
import { createTeacher, updateTeacher, deleteTeacher } from './actions'

export const dynamic = 'force-dynamic'

export default async function LehrpersonenPage() {
  const teachers = await prisma.teacher.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { courses: true } } },
  })

  return (
    <div>
      <PageHeader title="Lehrpersonen" subtitle="Lehrpersonen, die Kursen zugeordnet werden können. Bilder über die Medien-Bibliothek hochladen und URL hier einfügen." />

      <form action={createTeacher} className="card p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
        <div>
          <label className="field-label">Name *</label>
          <input name="name" required placeholder="z. B. Cyrill Rusch" className="field-input" />
        </div>
        <div>
          <label className="field-label">Rolle</label>
          <input name="role" placeholder="z. B. Lehrer" className="field-input" />
        </div>
        <div>
          <label className="field-label">Bild-URL</label>
          <input name="imageUrl" placeholder="/uploads/… oder https://…" className="field-input" />
        </div>
        <div>
          <label className="field-label">Reihenfolge</label>
          <input name="sortOrder" type="number" defaultValue={teachers.length} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <label className="field-label">Kurzbeschreibung</label>
          <textarea name="bio" rows={2} className="field-input" />
        </div>
        <div className="md:col-span-2">
          <SubmitButton pendingLabel="…">+ Lehrperson hinzufügen</SubmitButton>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teachers.length === 0 && (
          <p className="font-sans text-sm text-text-secondary">Noch keine Lehrpersonen angelegt.</p>
        )}
        {teachers.map((t) => (
          <div key={t.id} className="card p-4">
            <div className="flex items-center gap-3 mb-3">
              {t.imageUrl ? (
                <img src={t.imageUrl} alt={t.name} className="w-12 h-12 rounded-full object-cover border border-border" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-border/60 flex items-center justify-center font-heading font-bold text-dark">
                  {t.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
              )}
              <div>
                <p className="font-heading font-bold text-dark">{t.name}</p>
                <p className="font-sans text-xs text-text-secondary">{t.role || '—'} · {t._count.courses} Kurs(e)</p>
              </div>
            </div>
            <form action={updateTeacher} className="grid grid-cols-2 gap-2">
              <input type="hidden" name="id" value={t.id} />
              <input name="name" defaultValue={t.name} className="field-input" />
              <input name="role" defaultValue={t.role ?? ''} placeholder="Rolle" className="field-input" />
              <input name="imageUrl" defaultValue={t.imageUrl ?? ''} placeholder="Bild-URL" className="field-input col-span-2" />
              <input name="sortOrder" type="number" defaultValue={t.sortOrder} className="field-input" />
              <textarea name="bio" defaultValue={t.bio ?? ''} rows={2} placeholder="Beschreibung" className="field-input col-span-2" />
              <div className="col-span-2 flex justify-between">
                <SubmitButton className="btn-secondary" pendingLabel="…">Speichern</SubmitButton>
              </div>
            </form>
            <form action={deleteTeacher} className="mt-2">
              <input type="hidden" name="id" value={t.id} />
              <DeleteButton confirm={`Lehrperson "${t.name}" löschen?`} />
            </form>
          </div>
        ))}
      </div>
    </div>
  )
}

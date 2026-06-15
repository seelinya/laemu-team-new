import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton, DeleteButton } from '@/components/admin/ui'
import { CourseFields } from '@/components/admin/CourseFields'
import { MODULE_STATUS, LESSON_TYPES } from '@/lib/constants'
import {
  updateCourse, deleteCourse,
  createModule, updateModule, deleteModule,
  createLesson, updateLesson, deleteLesson,
} from '../actions'

export const dynamic = 'force-dynamic'

export default async function KursEditPage({ params }: { params: { id: string } }) {
  const [course, instrumente, teachers] = await Promise.all([
    prisma.course.findUnique({
      where: { id: params.id },
      include: {
        modules: {
          orderBy: { sortOrder: 'asc' },
          include: { lessons: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    }),
    prisma.instrument.findMany({ orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }] }),
    prisma.teacher.findMany({ orderBy: { name: 'asc' } }),
  ])

  if (!course) notFound()

  return (
    <div>
      <PageHeader
        title={`${course.emoji} ${course.title}`}
        subtitle="Kurseinstellungen, Module und Lektionen bearbeiten."
        back={{ href: '/admin/kurse', label: 'Zurück zu Kursen' }}
      />

      {/* Kurseinstellungen */}
      <details className="card mb-6" open>
        <summary className="cursor-pointer px-5 py-3 font-heading font-bold text-dark">Kurseinstellungen</summary>
        <form action={updateCourse} className="p-5 pt-0">
          <input type="hidden" name="id" value={course.id} />
          <CourseFields course={course} instrumente={instrumente} teachers={teachers} />
          <div className="mt-5 flex items-center justify-between">
            <SubmitButton>Änderungen speichern</SubmitButton>
          </div>
        </form>
        <form action={deleteCourse} className="px-5 pb-5">
          <input type="hidden" name="id" value={course.id} />
          <DeleteButton label="Kurs löschen" confirm={`Kurs "${course.title}" mit allen Modulen und Lektionen löschen?`} />
        </form>
      </details>

      {/* Module */}
      <h2 className="font-heading text-xl font-bold text-dark mb-3">Module & Lektionen</h2>

      <div className="space-y-4">
        {course.modules.map((m, mi) => (
          <div key={m.id} className="card">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between gap-3 bg-background/40">
              <span className="font-heading font-bold text-dark">{mi + 1}. {m.title}</span>
              <span className="font-sans text-xs text-text-secondary">{m.lessons.length} Lektionen · {m.defaultStatus}</span>
            </div>

            <div className="p-5 space-y-4">
              {/* Modul bearbeiten */}
              <details>
                <summary className="cursor-pointer font-sans text-sm text-text-secondary hover:text-dark">⚙ Modul bearbeiten</summary>
                <form action={updateModule} className="mt-3 grid grid-cols-1 md:grid-cols-[1fr_180px_100px_auto] gap-2 items-end">
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="courseId" value={course.id} />
                  <div>
                    <label className="field-label">Titel</label>
                    <input name="title" defaultValue={m.title} className="field-input" />
                  </div>
                  <div>
                    <label className="field-label">Standard-Status</label>
                    <select name="defaultStatus" defaultValue={m.defaultStatus} className="field-input">
                      {MODULE_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Reihenfolge</label>
                    <input name="sortOrder" type="number" defaultValue={m.sortOrder} className="field-input" />
                  </div>
                  <SubmitButton className="btn-secondary">Speichern</SubmitButton>
                </form>
                <form action={deleteModule} className="mt-2">
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="courseId" value={course.id} />
                  <DeleteButton label="Modul löschen" confirm={`Modul "${m.title}" und seine Lektionen löschen?`} />
                </form>
              </details>

              {/* Lektionen */}
              <div className="divide-y divide-border border border-border">
                {m.lessons.length === 0 && (
                  <p className="p-3 font-sans text-xs text-text-secondary">Noch keine Lektionen.</p>
                )}
                {m.lessons.map((l, li) => (
                  <details key={l.id} className="group">
                    <summary className="cursor-pointer px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-background/50">
                      <span className="font-sans text-sm text-dark">{li + 1}. {l.title}</span>
                      <span className="font-sans text-[11px] text-text-secondary">{l.type} · {l.duration || '—'}</span>
                    </summary>
                    <form action={updateLesson} className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2 bg-background/30">
                      <input type="hidden" name="id" value={l.id} />
                      <input type="hidden" name="courseId" value={course.id} />
                      <div>
                        <label className="field-label">Titel</label>
                        <input name="title" defaultValue={l.title} className="field-input" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="field-label">Typ</label>
                          <select name="type" defaultValue={l.type} className="field-input">
                            {LESSON_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="field-label">Dauer</label>
                          <input name="duration" defaultValue={l.duration} placeholder="z. B. 12 min" className="field-input" />
                        </div>
                      </div>
                      <div>
                        <label className="field-label">Video-URL</label>
                        <input name="videoUrl" defaultValue={l.videoUrl ?? ''} placeholder="/uploads/… oder Vimeo/YouTube" className="field-input" />
                      </div>
                      <div>
                        <label className="field-label">PDF-URL</label>
                        <input name="pdfUrl" defaultValue={l.pdfUrl ?? ''} placeholder="/uploads/….pdf" className="field-input" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="field-label">Textinhalt</label>
                        <textarea name="textContent" rows={3} defaultValue={l.textContent ?? ''} className="field-input" />
                      </div>
                      <div className="md:col-span-2 flex items-center gap-3">
                        <input name="sortOrder" type="number" defaultValue={l.sortOrder} className="field-input w-24" />
                        <SubmitButton className="btn-secondary">Lektion speichern</SubmitButton>
                        <span className="flex-1" />
                      </div>
                    </form>
                    <form action={deleteLesson} className="px-3 pb-3 bg-background/30">
                      <input type="hidden" name="id" value={l.id} />
                      <input type="hidden" name="courseId" value={course.id} />
                      <DeleteButton label="Lektion löschen" confirm={`Lektion "${l.title}" löschen?`} />
                    </form>
                  </details>
                ))}
              </div>

              {/* Lektion hinzufügen */}
              <form action={createLesson} className="grid grid-cols-1 md:grid-cols-[1fr_140px_120px_auto] gap-2 items-end">
                <input type="hidden" name="moduleId" value={m.id} />
                <input type="hidden" name="courseId" value={course.id} />
                <div>
                  <label className="field-label">Neue Lektion</label>
                  <input name="title" required placeholder="Lektionstitel" className="field-input" />
                </div>
                <div>
                  <select name="type" defaultValue="video" className="field-input">
                    {LESSON_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <input name="duration" placeholder="Dauer" className="field-input" />
                </div>
                <SubmitButton pendingLabel="…">+ Lektion</SubmitButton>
              </form>
            </div>
          </div>
        ))}
      </div>

      {/* Modul hinzufügen */}
      <form action={createModule} className="card p-5 mt-4 grid grid-cols-1 md:grid-cols-[1fr_180px_auto] gap-3 items-end">
        <input type="hidden" name="courseId" value={course.id} />
        <div>
          <label className="field-label">Neues Modul</label>
          <input name="title" required placeholder="Modultitel" className="field-input" />
        </div>
        <div>
          <label className="field-label">Standard-Status</label>
          <select name="defaultStatus" defaultValue="not-started" className="field-input">
            {MODULE_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <SubmitButton pendingLabel="…">+ Modul hinzufügen</SubmitButton>
      </form>
    </div>
  )
}

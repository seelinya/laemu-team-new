import { COURSE_LEVELS } from '@/lib/constants'

type InstrumentOpt = { id: string; label: string; emoji: string }
type TeacherOpt = { id: string; name: string }

export function CourseFields({
  course,
  instrumente,
  teachers,
}: {
  course?: {
    title: string
    slug: string
    instrumentId: string
    level: string
    emoji: string
    teacherName: string
    teacherId: string | null
    description: string | null
    published: boolean
    sortOrder: number
  }
  instrumente: InstrumentOpt[]
  teachers: TeacherOpt[]
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <label className="field-label">Kurstitel *</label>
        <input name="title" required defaultValue={course?.title} placeholder="z. B. Grundlagenkurs" className="field-input" />
      </div>
      <div>
        <label className="field-label">Instrument *</label>
        <select name="instrumentId" required defaultValue={course?.instrumentId ?? ''} className="field-input">
          <option value="" disabled>Bitte wählen…</option>
          {instrumente.map((i) => (
            <option key={i.id} value={i.id}>{i.emoji} {i.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label">Stufe</label>
        <select name="level" defaultValue={course?.level ?? 'Starter'} className="field-input">
          {COURSE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div>
        <label className="field-label">Emoji</label>
        <input name="emoji" defaultValue={course?.emoji ?? '🎵'} className="field-input" />
      </div>
      <div>
        <label className="field-label">Slug (optional)</label>
        <input name="slug" defaultValue={course?.slug} placeholder="wird automatisch erzeugt" className="field-input font-mono text-xs" />
      </div>
      <div>
        <label className="field-label">Lehrperson (Name)</label>
        <input name="teacherName" defaultValue={course?.teacherName} placeholder="z. B. Cyrill Rusch" className="field-input" />
      </div>
      <div>
        <label className="field-label">Lehrperson (verknüpft)</label>
        <select name="teacherId" defaultValue={course?.teacherId ?? ''} className="field-input">
          <option value="">— keine —</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="field-label">Beschreibung</label>
        <textarea name="description" rows={3} defaultValue={course?.description ?? ''} className="field-input" />
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 font-sans text-sm">
          <input type="checkbox" name="published" defaultChecked={course?.published ?? true} /> Veröffentlicht
        </label>
        <div>
          <label className="field-label">Reihenfolge</label>
          <input name="sortOrder" type="number" defaultValue={course?.sortOrder ?? 0} className="field-input w-24" />
        </div>
      </div>
    </div>
  )
}

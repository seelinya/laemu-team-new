import Link from 'next/link'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton } from '@/components/admin/ui'
import { CourseFields } from '@/components/admin/CourseFields'
import { createCourse } from '../actions'

export const dynamic = 'force-dynamic'

export default async function NeuerKursPage() {
  const [instrumente, teachers] = await Promise.all([
    prisma.instrument.findMany({ orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }] }),
    prisma.teacher.findMany({ orderBy: { name: 'asc' } }),
  ])

  if (instrumente.length === 0) {
    return (
      <div>
        <PageHeader title="Neuer Kurs" back={{ href: '/admin/kurse', label: 'Zurück zu Kursen' }} />
        <p className="card p-5 font-sans text-sm text-text-secondary">
          Bitte zuerst ein <Link href="/admin/instrumente" className="text-accent-gold">Instrument</Link> anlegen.
        </p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Neuer Kurs" subtitle="Module & Lektionen können nach dem Speichern hinzugefügt werden." back={{ href: '/admin/kurse', label: 'Zurück zu Kursen' }} />
      <form action={createCourse} className="card p-6 max-w-3xl">
        <CourseFields instrumente={instrumente} teachers={teachers} />
        <div className="mt-6 flex gap-3">
          <SubmitButton pendingLabel="Wird erstellt…">Kurs erstellen</SubmitButton>
          <Link href="/admin/kurse" className="btn-secondary">Abbrechen</Link>
        </div>
      </form>
    </div>
  )
}

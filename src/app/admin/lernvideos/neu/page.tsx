import Link from 'next/link'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton } from '@/components/admin/ui'
import { LernvideoFields } from '@/components/admin/LernvideoFields'
import { createLernvideo } from '../actions'

export const dynamic = 'force-dynamic'

export default async function NeuesLernvideoPage() {
  const tags = await prisma.tag.findMany({ where: { category: { in: ['STYLE', 'MELODIE'] } }, orderBy: { name: 'asc' } })
  const styleVocab = tags.filter((t) => t.category === 'STYLE').map((t) => t.name)
  const melodieVocab = tags.filter((t) => t.category === 'MELODIE').map((t) => t.name)

  return (
    <div>
      <PageHeader
        title="Neues Lernvideo"
        subtitle="Stimmen-Videos, Noten, Audio und Mixer können nach dem Speichern ergänzt werden."
        back={{ href: '/admin/lernvideos', label: 'Zurück zur Datenbank' }}
      />
      <form action={createLernvideo} className="card p-6">
        <LernvideoFields styleVocab={styleVocab} melodieVocab={melodieVocab} />
        <div className="mt-6 flex gap-3">
          <SubmitButton pendingLabel="Wird erstellt…">Lernvideo erstellen</SubmitButton>
          <Link href="/admin/lernvideos" className="btn-secondary">Abbrechen</Link>
        </div>
      </form>
    </div>
  )
}

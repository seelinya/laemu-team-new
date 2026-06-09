import Link from 'next/link'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'

export const dynamic = 'force-dynamic'

const levelColor: Record<string, string> = {
  Starter: 'bg-accent-gold/10 text-accent-gold',
  Pro: 'bg-dark/10 text-dark',
  Allgemein: 'bg-blue-50 text-blue-700',
}

export default async function KursePage() {
  const instrumente = await prisma.instrument.findMany({
    orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
    include: {
      courses: {
        orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
        include: { _count: { select: { modules: true } }, modules: { select: { _count: { select: { lessons: true } } } } },
      },
    },
  })

  return (
    <div>
      <PageHeader
        title="Kurse & Lektionen"
        subtitle="Lehrgänge gliedern sich in Instrumente → Kurse → Module → Lektionen."
        action={{ href: '/admin/kurse/neu', label: 'Neuer Kurs' }}
      />

      {instrumente.length === 0 && (
        <p className="card p-5 font-sans text-sm text-text-secondary">
          Noch keine Instrumente. Lege zuerst <Link href="/admin/instrumente" className="text-accent-gold">Instrumente</Link> an.
        </p>
      )}

      <div className="space-y-6">
        {instrumente.map((inst) => (
          <div key={inst.id}>
            <h2 className="font-heading text-lg font-bold text-dark mb-2">
              {inst.emoji} {inst.label}{' '}
              <span className="font-sans text-xs font-normal text-text-secondary">({inst.courses.length} Kurse)</span>
            </h2>
            {inst.courses.length === 0 ? (
              <p className="card p-4 font-sans text-sm text-text-secondary">Keine Kurse für dieses Instrument.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {inst.courses.map((c) => {
                  const lessonCount = c.modules.reduce((s, m) => s + m._count.lessons, 0)
                  return (
                    <Link key={c.id} href={`/admin/kurse/${c.id}`} className="card p-4 hover:border-dark transition-colors flex items-start justify-between gap-3">
                      <div>
                        <p className="font-heading font-bold text-dark">{c.emoji} {c.title}</p>
                        <p className="font-sans text-xs text-text-secondary mt-1">
                          {c.teacherName || '—'} · {c._count.modules} Module · {lessonCount} Lektionen
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`badge ${levelColor[c.level] ?? 'bg-border/50 text-dark'}`}>{c.level}</span>
                        {!c.published && <span className="badge bg-red-50 text-red-700">Entwurf</span>}
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

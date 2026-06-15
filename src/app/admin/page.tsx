import Link from 'next/link'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

async function getStats() {
  const [instrumente, kurse, module, lektionen, lernvideos, tags, medien, team] =
    await Promise.all([
      prisma.instrument.count(),
      prisma.course.count(),
      prisma.module.count(),
      prisma.lesson.count(),
      prisma.lernvideo.count(),
      prisma.tag.count(),
      prisma.mediaAsset.count(),
      prisma.teamUser.count(),
    ])
  return { instrumente, kurse, module, lektionen, lernvideos, tags, medien, team }
}

const CARDS: { href: string; label: string; key: keyof Awaited<ReturnType<typeof getStats>>; icon: string }[] = [
  { href: '/admin/instrumente', label: 'Instrumente', key: 'instrumente', icon: '🎻' },
  { href: '/admin/kurse', label: 'Kurse', key: 'kurse', icon: '📚' },
  { href: '/admin/kurse', label: 'Module', key: 'module', icon: '🗂️' },
  { href: '/admin/kurse', label: 'Lektionen', key: 'lektionen', icon: '📝' },
  { href: '/admin/lernvideos', label: 'Lernvideos', key: 'lernvideos', icon: '🎬' },
  { href: '/admin/tags', label: 'Tags', key: 'tags', icon: '🏷️' },
  { href: '/admin/medien', label: 'Medien', key: 'medien', icon: '🖼️' },
  { href: '/admin/team', label: 'Team-Konten', key: 'team', icon: '👥' },
]

export default async function DashboardPage() {
  const [user, stats] = await Promise.all([getCurrentUser(), getStats()])
  const recent = await prisma.lernvideo.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 5,
    select: { id: true, title: true, instrumentLabel: true, updatedAt: true },
  })

  return (
    <div>
      <h1 className="font-heading text-3xl font-black text-dark">
        Willkommen, {user?.name?.split(' ')[0] ?? 'Team'} 👋
      </h1>
      <p className="font-sans text-sm text-text-secondary mt-1 mb-8">
        Hier verwaltet das LAEMU-Team alle Inhalte: Lehrgänge, Kurse, Lektionen, Lernvideos, Tags und Medien.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {CARDS.map((c) => (
          <Link key={c.label} href={c.href} className="card p-5 hover:border-dark transition-colors">
            <div className="text-2xl">{c.icon}</div>
            <div className="font-heading text-3xl font-black text-dark mt-2">{stats[c.key]}</div>
            <div className="font-sans text-xs text-text-secondary uppercase tracking-widest mt-1">
              {c.label}
            </div>
          </Link>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-heading text-lg font-bold text-dark mb-3">Zuletzt bearbeitete Lernvideos</h2>
        {recent.length === 0 ? (
          <p className="font-sans text-sm text-text-secondary">
            Noch keine Lernvideos. <Link href="/admin/lernvideos/neu" className="text-accent-gold">Jetzt eines anlegen →</Link>
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {recent.map((v) => (
              <li key={v.id} className="py-2.5 flex items-center justify-between">
                <Link href={`/admin/lernvideos/${v.id}`} className="font-sans text-sm text-dark hover:text-accent-gold">
                  {v.title} <span className="text-text-secondary">· {v.instrumentLabel}</span>
                </Link>
                <span className="font-sans text-xs text-text-secondary">
                  {new Date(v.updatedAt).toLocaleDateString('de-CH')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

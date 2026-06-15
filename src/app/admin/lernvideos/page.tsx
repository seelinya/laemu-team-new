import Link from 'next/link'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { parseStringArray } from '@/lib/json'
import { PLAN_LABELS } from '@/lib/constants'

export const dynamic = 'force-dynamic'

const planColor: Record<string, string> = {
  free: 'bg-border/60 text-text-secondary',
  starter: 'bg-accent-gold/10 text-accent-gold',
  pro: 'bg-dark/10 text-dark',
}

export default async function LernvideosPage() {
  const videos = await prisma.lernvideo.findMany({
    orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    include: { _count: { select: { stimmenSections: true } } },
  })

  return (
    <div>
      <PageHeader
        title="Lernvideos (Stücke)"
        subtitle="Die Stücke der Lernvideo-Datenbank mit Stimmen-Videos, Noten, Audio und Mixer."
        action={{ href: '/admin/lernvideos/neu', label: 'Neues Lernvideo' }}
      />

      {videos.length === 0 ? (
        <p className="card p-5 font-sans text-sm text-text-secondary">Noch keine Lernvideos angelegt.</p>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-background/60 border-b border-border">
              <tr className="font-sans text-[11px] uppercase tracking-widest text-text-secondary">
                <th className="px-4 py-2.5">Titel</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Instrument</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Taktart</th>
                <th className="px-4 py-2.5">Plan</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Stimmen</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {videos.map((v) => {
                const tags = [...parseStringArray(v.styleTags), ...parseStringArray(v.melodieTags)]
                return (
                  <tr key={v.id} className="hover:bg-background/40">
                    <td className="px-4 py-3">
                      <Link href={`/admin/lernvideos/${v.id}`} className="font-sans text-sm font-semibold text-dark hover:text-accent-gold">
                        {v.title}
                      </Link>
                      <p className="font-sans text-xs text-text-secondary">{v.artist} {v.year ? `· ${v.year}` : ''}</p>
                      {tags.length > 0 && (
                        <p className="font-sans text-[11px] text-text-secondary mt-0.5">🏷 {tags.join(', ')}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell font-sans text-sm text-dark">{v.instrumentLabel || '—'}</td>
                    <td className="px-4 py-3 hidden md:table-cell font-sans text-sm text-text-secondary">{v.taktart || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${planColor[v.plan] ?? ''}`}>{PLAN_LABELS[v.plan] ?? v.plan}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell font-sans text-sm text-text-secondary">{v._count.stimmenSections}</td>
                    <td className="px-4 py-3">
                      {v.published ? (
                        <span className="badge bg-green-50 text-green-700">Live</span>
                      ) : (
                        <span className="badge bg-red-50 text-red-700">Entwurf</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

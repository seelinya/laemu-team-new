import { prisma } from '@/lib/db'
import { json, corsPreflight } from '@/lib/api'
import { serializeCourse } from '@/lib/serialize'

export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return corsPreflight()
}

// Liefert alle veröffentlichten Kurse, nach Instrument gruppiert.
export async function GET() {
  const instrumente = await prisma.instrument.findMany({
    orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
    include: {
      courses: {
        where: { published: true },
        orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
        include: {
          modules: {
            orderBy: { sortOrder: 'asc' },
            include: { lessons: { orderBy: { sortOrder: 'asc' } } },
          },
        },
      },
    },
  })

  const result = instrumente.map((inst) => ({
    id: inst.slug,
    label: inst.label,
    emoji: inst.emoji,
    courses: inst.courses.map((c) => serializeCourse(c, inst.slug, inst.label)),
  }))

  return json(result)
}

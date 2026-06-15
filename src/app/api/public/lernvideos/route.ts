import { prisma } from '@/lib/db'
import { json, corsPreflight } from '@/lib/api'
import { serializeLernvideo } from '@/lib/serialize'

export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return corsPreflight()
}

export async function GET() {
  const videos = await prisma.lernvideo.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    include: {
      stimmenSections: {
        orderBy: { sortOrder: 'asc' },
        include: {
          videos: { orderBy: { sortOrder: 'asc' } },
          noten: { orderBy: { sortOrder: 'asc' } },
          audioSamples: { orderBy: { sortOrder: 'asc' } },
        },
      },
      mixerMusicians: { orderBy: { sortOrder: 'asc' } },
      voices: { orderBy: { sortOrder: 'asc' } },
    },
  })
  return json(videos.map(serializeLernvideo))
}

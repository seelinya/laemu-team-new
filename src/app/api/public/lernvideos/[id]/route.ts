import { prisma } from '@/lib/db'
import { json, corsPreflight } from '@/lib/api'
import { serializeLernvideo } from '@/lib/serialize'

export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return corsPreflight()
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const video = await prisma.lernvideo.findFirst({
    where: { id: params.id, published: true },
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
  if (!video) return json({ error: 'Nicht gefunden' }, { status: 404 })
  return json(serializeLernvideo(video))
}

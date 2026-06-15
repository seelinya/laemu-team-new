import { prisma } from '@/lib/db'
import { json, corsPreflight } from '@/lib/api'
import { serializeInstrument } from '@/lib/serialize'

export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return corsPreflight()
}

export async function GET() {
  const instrumente = await prisma.instrument.findMany({
    orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
  })
  return json(instrumente.map(serializeInstrument))
}

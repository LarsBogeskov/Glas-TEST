import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const withCapacity = searchParams.get('capacity') === 'true'
  const date = searchParams.get('date')

  const workshops = await prisma.workshop.findMany({
    where: { isActive: true },
    include: withCapacity && date
      ? {
          capacities: {
            where: { date: new Date(date) },
          },
        }
      : undefined,
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(workshops)
}

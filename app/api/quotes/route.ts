import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const now = new Date()

  // Only return active quotes valid today
  const quotes = await prisma.quote.findMany({
    where: {
      isActive: true,
      validFrom: { lte: now },
      validTo: { gte: now },
    },
    include: {
      workshop: { select: { name: true, city: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Parse content JSON
  const parsed = quotes.map((q) => ({
    ...q,
    content: JSON.parse(q.content),
  }))

  await createAuditLog({
    userId: (session.user as any).id,
    action: AuditActions.QUOTE_VIEWED,
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(parsed)
}

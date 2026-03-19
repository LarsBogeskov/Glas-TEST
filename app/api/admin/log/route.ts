import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId')
  const action = searchParams.get('action')
  const entity = searchParams.get('entity')
  const from = searchParams.get('from')
  const to = searchParams.get('to')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '50')

  const where: any = {}
  if (userId) where.userId = userId
  if (action) where.action = { contains: action }
  if (entity) where.entity = entity
  if (from) where.createdAt = { ...where.createdAt, gte: new Date(from) }
  if (to) where.createdAt = { ...where.createdAt, lte: new Date(to) }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { email: true, name: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ])

  return NextResponse.json({
    logs: logs.map((l) => ({
      ...l,
      details: l.details ? JSON.parse(l.details) : null,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

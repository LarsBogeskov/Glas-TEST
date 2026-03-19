import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'
import { Role } from '@prisma/client'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const workshopId = searchParams.get('workshopId')
  const from = searchParams.get('from')
  const to = searchParams.get('to')

  const where: any = {}
  if (workshopId) where.workshopId = workshopId
  if (from) where.date = { ...where.date, gte: new Date(from) }
  if (to) where.date = { ...where.date, lte: new Date(to) }

  const capacities = await prisma.workshopCapacity.findMany({
    where,
    include: {
      workshop: { select: { name: true, city: true } },
    },
    orderBy: [{ workshopId: 'asc' }, { date: 'asc' }],
  })

  return NextResponse.json(capacities)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const body = await req.json()
  const { workshopId, date, totalSlots, availableSlots } = body

  if (!workshopId || !date || totalSlots == null) {
    return NextResponse.json({ error: 'Værksted, dato og kapacitet er påkrævet' }, { status: 400 })
  }

  const dateObj = new Date(date)
  dateObj.setHours(0, 0, 0, 0)

  const capacity = await prisma.workshopCapacity.upsert({
    where: { workshopId_date: { workshopId, date: dateObj } },
    update: {
      totalSlots,
      availableSlots: availableSlots ?? totalSlots,
    },
    create: {
      workshopId,
      date: dateObj,
      totalSlots,
      availableSlots: availableSlots ?? totalSlots,
    },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.CAPACITY_UPDATED,
    entity: 'WorkshopCapacity',
    entityId: capacity.id,
    details: { workshopId, date, totalSlots, availableSlots },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(capacity)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const body = await req.json()

  // Bulk update: generate capacity for a date range
  const { workshopId, fromDate, toDate, totalSlots, skipWeekends } = body

  if (!workshopId || !fromDate || !toDate || totalSlots == null) {
    return NextResponse.json({ error: 'Alle felter er påkrævet' }, { status: 400 })
  }

  const start = new Date(fromDate)
  const end = new Date(toDate)
  const results = []

  const current = new Date(start)
  while (current <= end) {
    const dayOfWeek = current.getDay()
    if (!skipWeekends || (dayOfWeek !== 0 && dayOfWeek !== 6)) {
      const date = new Date(current)
      date.setHours(0, 0, 0, 0)

      const capacity = await prisma.workshopCapacity.upsert({
        where: { workshopId_date: { workshopId, date } },
        update: { totalSlots },
        create: { workshopId, date, totalSlots, availableSlots: totalSlots },
      })
      results.push(capacity)
    }
    current.setDate(current.getDate() + 1)
  }

  await createAuditLog({
    userId: user.id,
    action: AuditActions.CAPACITY_UPDATED,
    details: { workshopId, fromDate, toDate, totalSlots, count: results.length },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json({ updated: results.length })
}

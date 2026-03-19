import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'
import { CaseStatus } from '@prisma/client'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') as CaseStatus | null
  const workshopId = searchParams.get('workshopId')
  const search = searchParams.get('search')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')

  const where: any = {}
  if (status) where.status = status
  if (workshopId) where.workshopId = workshopId
  if (search) {
    where.OR = [
      { caseNumber: { contains: search } },
      { user: { name: { contains: search } } },
      { user: { email: { contains: search } } },
      { car: { licensePlate: { contains: search } } },
    ]
  }

  const [cases, total] = await Promise.all([
    prisma.case.findMany({
      where,
      include: {
        user: { select: { id: true, email: true, name: true, phone: true } },
        workshop: { select: { name: true, city: true } },
        car: true,
        appointments: { orderBy: { scheduledAt: 'desc' }, take: 1 },
        _count: { select: { workOrders: true } },
      },
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.case.count({ where }),
  ])

  return NextResponse.json({
    cases,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const body = await req.json()
  const { id, status, estimatedReady, notes, workshopId } = body

  if (!id) {
    return NextResponse.json({ error: 'Sag ID mangler' }, { status: 400 })
  }

  const updates: any = {}
  if (status) updates.status = status
  if (estimatedReady) updates.estimatedReady = new Date(estimatedReady)
  if (notes !== undefined) updates.notes = notes
  if (workshopId) updates.workshopId = workshopId

  const updatedCase = await prisma.case.update({
    where: { id },
    data: updates,
  })

  // Add status history entry if status changed
  if (status) {
    await prisma.caseStatusHistory.create({
      data: {
        caseId: id,
        status,
        note: notes || `Status opdateret til ${status}`,
        createdBy: user.id,
      },
    })

    await createAuditLog({
      userId: user.id,
      action: AuditActions.CASE_STATUS_CHANGED,
      entity: 'Case',
      entityId: id,
      details: { newStatus: status, estimatedReady },
      ipAddress: getIpAddress(req),
    })
  }

  return NextResponse.json(updatedCase)
}

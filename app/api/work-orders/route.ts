import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'
import { Role } from '@prisma/client'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const { searchParams } = new URL(req.url)
  const caseId = searchParams.get('caseId')

  if (!caseId) {
    return NextResponse.json({ error: 'Sag ID mangler' }, { status: 400 })
  }

  // Verify access
  if (user.role === Role.CUSTOMER) {
    const caseData = await prisma.case.findFirst({ where: { id: caseId, userId: user.id } })
    if (!caseData) {
      return NextResponse.json({ error: 'Ingen adgang' }, { status: 403 })
    }
  }

  const workOrders = await prisma.workOrder.findMany({
    where: { caseId },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(workOrders)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any

  // Only admin can create work orders
  if (user.role === Role.CUSTOMER) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const body = await req.json()
  const { caseId, description, quantity, unitPrice } = body

  if (!caseId || !description) {
    return NextResponse.json({ error: 'Sag og beskrivelse er påkrævet' }, { status: 400 })
  }

  const totalPrice = quantity && unitPrice ? quantity * unitPrice : null

  const workOrder = await prisma.workOrder.create({
    data: {
      caseId,
      description,
      quantity: quantity || 1,
      unitPrice,
      totalPrice,
      status: 'PENDING',
    },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.WORK_ORDER_CREATED,
    entity: 'WorkOrder',
    entityId: workOrder.id,
    details: { caseId, description },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(workOrder, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const body = await req.json()
  const { id, status } = body

  if (!id || !status) {
    return NextResponse.json({ error: 'ID og status er påkrævet' }, { status: 400 })
  }

  const workOrder = await prisma.workOrder.findUnique({ where: { id } })
  if (!workOrder) {
    return NextResponse.json({ error: 'Ordre ikke fundet' }, { status: 404 })
  }

  // Customers can only approve/reject their own work orders
  if (user.role === Role.CUSTOMER) {
    const caseData = await prisma.case.findFirst({ where: { id: workOrder.caseId, userId: user.id } })
    if (!caseData) {
      return NextResponse.json({ error: 'Ingen adgang' }, { status: 403 })
    }
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ error: 'Ugyldigt statusskift' }, { status: 400 })
    }
  }

  const updated = await prisma.workOrder.update({
    where: { id },
    data: {
      status,
      approvedBy: status === 'APPROVED' ? user.id : null,
      approvedAt: status === 'APPROVED' ? new Date() : null,
    },
  })

  const action = status === 'APPROVED' ? AuditActions.WORK_ORDER_APPROVED : AuditActions.WORK_ORDER_REJECTED
  await createAuditLog({
    userId: user.id,
    action,
    entity: 'WorkOrder',
    entityId: id,
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(updated)
}

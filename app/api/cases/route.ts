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
  const caseId = searchParams.get('id')

  if (caseId) {
    // Get single case
    const caseData = await prisma.case.findUnique({
      where: { id: caseId },
      include: {
        workshop: true,
        car: true,
        appointments: { orderBy: { scheduledAt: 'desc' } },
        workOrders: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!caseData) {
      return NextResponse.json({ error: 'Sag ikke fundet' }, { status: 404 })
    }

    // Customer can only see their own cases
    if (user.role === Role.CUSTOMER && caseData.userId !== user.id) {
      return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
    }

    await createAuditLog({
      userId: user.id,
      action: AuditActions.CASE_VIEWED,
      entity: 'Case',
      entityId: caseId,
      ipAddress: getIpAddress(req),
    })

    return NextResponse.json(caseData)
  }

  // List cases
  const where =
    user.role === Role.CUSTOMER
      ? { userId: user.id }
      : searchParams.get('userId')
        ? { userId: searchParams.get('userId')! }
        : {}

  const cases = await prisma.case.findMany({
    where,
    include: {
      workshop: { select: { name: true, city: true } },
      car: { select: { licensePlate: true, make: true, model: true } },
      _count: { select: { appointments: true, workOrders: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(cases)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const body = await req.json()

  const { description, workshopId, licensePlate, carMake, carModel, carYear, insuranceCase, insuranceRef } = body

  if (!description || !workshopId) {
    return NextResponse.json({ error: 'Beskrivelse og værksted er påkrævet' }, { status: 400 })
  }

  // Create or find car
  let car = null
  if (licensePlate) {
    car = await prisma.car.findFirst({
      where: { licensePlate: licensePlate.toUpperCase(), userId: user.id },
    })
    if (!car) {
      car = await prisma.car.create({
        data: {
          licensePlate: licensePlate.toUpperCase(),
          make: carMake,
          model: carModel,
          year: carYear ? parseInt(carYear) : null,
          userId: user.id,
        },
      })
    }
  }

  // Generate unique case number
  const year = new Date().getFullYear()
  const count = await prisma.case.count()
  const caseNumber = `BD-${year}-${String(count + 1).padStart(5, '0')}`

  const newCase = await prisma.case.create({
    data: {
      caseNumber,
      userId: user.id,
      workshopId,
      carId: car?.id,
      description,
      insuranceCase: insuranceCase || false,
      insuranceRef,
      statusHistory: {
        create: {
          status: 'RECEIVED',
          note: 'Sag oprettet',
          createdBy: user.id,
        },
      },
    },
    include: { workshop: true, car: true },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.CASE_CREATED,
    entity: 'Case',
    entityId: newCase.id,
    details: { caseNumber, workshopId },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(newCase, { status: 201 })
}

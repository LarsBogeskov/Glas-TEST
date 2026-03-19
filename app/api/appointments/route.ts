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

  const where =
    user.role === Role.CUSTOMER
      ? { userId: user.id }
      : searchParams.get('userId')
        ? { userId: searchParams.get('userId')! }
        : {}

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      workshop: { select: { name: true, city: true, address: true } },
      case: { select: { caseNumber: true, status: true } },
    },
    orderBy: { scheduledAt: 'asc' },
  })

  return NextResponse.json(appointments)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const body = await req.json()

  const {
    workshopId,
    caseId,
    type,
    scheduledAt,
    notes,
    loanCar,
    loanCarExcess,
    targetUserId, // for admin booking on behalf of customer
  } = body

  if (!workshopId || !type || !scheduledAt) {
    return NextResponse.json({ error: 'Værksted, type og tidspunkt er påkrævet' }, { status: 400 })
  }

  // Determine the actual user
  const isAdminBooking =
    targetUserId && targetUserId !== user.id && user.role !== Role.CUSTOMER
  const bookingUserId = isAdminBooking ? targetUserId : user.id

  // Check capacity
  const date = new Date(scheduledAt)
  date.setHours(0, 0, 0, 0)

  const capacity = await prisma.workshopCapacity.findUnique({
    where: { workshopId_date: { workshopId, date } },
  })

  if (capacity && capacity.availableSlots <= 0) {
    return NextResponse.json({ error: 'Ingen ledige tider på den valgte dato' }, { status: 409 })
  }

  // Reduce available slots
  if (capacity) {
    await prisma.workshopCapacity.update({
      where: { workshopId_date: { workshopId, date } },
      data: { availableSlots: { decrement: 1 } },
    })
  }

  const appointment = await prisma.appointment.create({
    data: {
      userId: bookingUserId,
      workshopId,
      caseId,
      type,
      scheduledAt: new Date(scheduledAt),
      notes,
      loanCar: loanCar || false,
      loanCarExcess: loanCarExcess || false,
      status: 'PENDING',
      bookedByAdminId: isAdminBooking ? user.id : null,
      bookedByPhone: isAdminBooking,
    },
    include: {
      workshop: { select: { name: true, city: true } },
    },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.APPOINTMENT_CREATED,
    entity: 'Appointment',
    entityId: appointment.id,
    details: {
      workshopId,
      type,
      scheduledAt,
      loanCar,
      isAdminBooking,
      targetUserId: bookingUserId,
    },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(appointment, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const body = await req.json()
  const { id, status, ...updates } = body

  if (!id) {
    return NextResponse.json({ error: 'Booking ID mangler' }, { status: 400 })
  }

  const existing = await prisma.appointment.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'Booking ikke fundet' }, { status: 404 })
  }

  // Customers can only cancel their own appointments
  if (user.role === Role.CUSTOMER) {
    if (existing.userId !== user.id) {
      return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
    }
    if (status && status !== 'CANCELLED') {
      return NextResponse.json({ error: 'Du kan kun annullere bookinger' }, { status: 403 })
    }
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status, ...updates },
  })

  // Restore capacity on cancellation
  if (status === 'CANCELLED') {
    const date = new Date(existing.scheduledAt)
    date.setHours(0, 0, 0, 0)
    await prisma.workshopCapacity.updateMany({
      where: { workshopId: existing.workshopId, date },
      data: { availableSlots: { increment: 1 } },
    })

    await createAuditLog({
      userId: user.id,
      action: AuditActions.APPOINTMENT_CANCELLED,
      entity: 'Appointment',
      entityId: id,
      ipAddress: getIpAddress(req),
    })
  }

  return NextResponse.json(updated)
}

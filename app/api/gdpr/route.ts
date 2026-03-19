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

  const user = session.user as any

  // Export all user data (GDPR Article 15 - Right of access)
  const userData = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      cars: true,
      cases: {
        include: {
          statusHistory: true,
          workOrders: true,
          appointments: true,
        },
      },
      appointments: true,
      chatSessions: {
        include: { messages: true },
      },
    },
  })

  if (!userData) {
    return NextResponse.json({ error: 'Bruger ikke fundet' }, { status: 404 })
  }

  // Remove sensitive fields
  const { hashedPassword, ...safeData } = userData

  await createAuditLog({
    userId: user.id,
    action: AuditActions.GDPR_DATA_EXPORTED,
    details: { requestType: 'DATA_EXPORT' },
    ipAddress: getIpAddress(req),
  })

  // Log GDPR request
  await prisma.gdprRequest.create({
    data: {
      userId: user.id,
      type: 'DATA_EXPORT',
      status: 'COMPLETED',
      processedAt: new Date(),
    },
  })

  return NextResponse.json(safeData)
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any

  // Submit deletion request (GDPR Article 17 - Right to erasure)
  const request = await prisma.gdprRequest.create({
    data: {
      userId: user.id,
      type: 'DATA_DELETION',
      status: 'PENDING',
    },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.GDPR_REQUEST_SUBMITTED,
    details: { requestType: 'DATA_DELETION', requestId: request.id },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json({
    message:
      'Din sletteanmodning er modtaget og vil blive behandlet inden for 30 dage. Du vil modtage en bekræftelse.',
    requestId: request.id,
  })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const body = await req.json()
  const { marketingConsent } = body

  await prisma.user.update({
    where: { id: user.id },
    data: { marketingConsent: marketingConsent ?? false },
  })

  await createAuditLog({
    userId: user.id,
    action: marketingConsent ? AuditActions.GDPR_CONSENT_GIVEN : AuditActions.GDPR_CONSENT_WITHDRAWN,
    details: { type: 'MARKETING_CONSENT', value: marketingConsent },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json({ success: true })
}

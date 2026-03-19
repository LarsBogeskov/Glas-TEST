import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { email, name, phone, password, gdprConsent, marketingConsent } = body

  if (!email || !password) {
    return NextResponse.json({ error: 'Email og adgangskode er påkrævet' }, { status: 400 })
  }

  if (!gdprConsent) {
    return NextResponse.json(
      { error: 'GDPR samtykke er påkrævet for at oprette en konto' },
      { status: 400 }
    )
  }

  if (password.length < 8) {
    return NextResponse.json({ error: 'Adgangskoden skal være mindst 8 tegn' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  })

  if (existing) {
    return NextResponse.json(
      { error: 'En konto med denne email eksisterer allerede' },
      { status: 409 }
    )
  }

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      name,
      phone,
      hashedPassword: await bcrypt.hash(password, 12),
      role: 'CUSTOMER',
      gdprConsent: true,
      gdprConsentAt: new Date(),
      marketingConsent: marketingConsent || false,
    },
    select: { id: true, email: true, name: true },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.REGISTER,
    entity: 'User',
    entityId: user.id,
    details: { email, marketingConsent },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(user, { status: 201 })
}

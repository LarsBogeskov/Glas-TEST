import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isAdmin, isSuperAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'
import bcrypt from 'bcryptjs'
import { Role } from '@prisma/client'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const role = searchParams.get('role') as Role | null
  const search = searchParams.get('search')

  const users = await prisma.user.findMany({
    where: {
      ...(role ? { role } : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search } },
              { name: { contains: search } },
              { phone: { contains: search } },
            ],
          }
        : {}),
      dataDeletedAt: null,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      gdprConsent: true,
      gdprConsentAt: true,
      marketingConsent: true,
      createdAt: true,
      _count: { select: { cases: true, appointments: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(users)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const body = await req.json()
  const { email, name, phone, address, role, password } = body

  if (!email || !password) {
    return NextResponse.json({ error: 'Email og adgangskode er påkrævet' }, { status: 400 })
  }

  // Only super admin can create admin users
  if ([Role.ADMIN, Role.SUPER_ADMIN].includes(role) && !isSuperAdmin(user.role)) {
    return NextResponse.json({ error: 'Kun super admin kan oprette admin-brugere' }, { status: 403 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'Bruger med denne email eksisterer allerede' }, { status: 409 })
  }

  const newUser = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      name,
      phone,
      address,
      role: role || Role.CUSTOMER,
      hashedPassword: await bcrypt.hash(password, 12),
      gdprConsent: true,
      gdprConsentAt: new Date(),
    },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.USER_CREATED,
    entity: 'User',
    entityId: newUser.id,
    details: { email, role },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(newUser, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const body = await req.json()
  const { id, role, password, ...updates } = body

  if (!id) {
    return NextResponse.json({ error: 'Bruger ID mangler' }, { status: 400 })
  }

  // Only super admin can change roles
  if (role && !isSuperAdmin(user.role)) {
    return NextResponse.json({ error: 'Kun super admin kan ændre brugerroller' }, { status: 403 })
  }

  const updateData: any = { ...updates }
  if (role) updateData.role = role
  if (password) updateData.hashedPassword = await bcrypt.hash(password, 12)

  const updated = await prisma.user.update({
    where: { id },
    data: updateData,
    select: { id: true, email: true, name: true, role: true },
  })

  await createAuditLog({
    userId: user.id,
    action: role ? AuditActions.USER_ROLE_CHANGED : AuditActions.USER_UPDATED,
    entity: 'User',
    entityId: id,
    details: { changes: Object.keys(updateData) },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(updated)
}

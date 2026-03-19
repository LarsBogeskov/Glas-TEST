import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const activeOnly = searchParams.get('active') === 'true'
  const workshopId = searchParams.get('workshopId')
  const department = searchParams.get('department')

  const now = new Date()
  const where: any = {}
  if (activeOnly) {
    where.isActive = true
    where.validFrom = { lte: now }
    where.validTo = { gte: now }
  }
  if (workshopId) where.workshopId = workshopId
  if (department) where.department = department

  const quotes = await prisma.quote.findMany({
    where,
    include: { workshop: { select: { name: true, city: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(quotes.map((q) => ({ ...q, content: JSON.parse(q.content) })))
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const body = await req.json()
  const { workshopId, department, title, description, content, validFrom, validTo, isActive } = body

  if (!title || !content || !validFrom || !validTo) {
    return NextResponse.json({ error: 'Titel, indhold og gyldighed er påkrævet' }, { status: 400 })
  }

  const quote = await prisma.quote.create({
    data: {
      workshopId,
      department,
      title,
      description,
      content: JSON.stringify(content),
      validFrom: new Date(validFrom),
      validTo: new Date(validTo),
      isActive: isActive !== false,
      createdBy: user.id,
    },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.QUOTE_CREATED,
    entity: 'Quote',
    entityId: quote.id,
    details: { title, validFrom, validTo },
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(quote, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const body = await req.json()
  const { id, content, ...updates } = body

  if (!id) {
    return NextResponse.json({ error: 'Tilbud ID mangler' }, { status: 400 })
  }

  const quote = await prisma.quote.update({
    where: { id },
    data: {
      ...updates,
      ...(content ? { content: JSON.stringify(content) } : {}),
      ...(updates.validFrom ? { validFrom: new Date(updates.validFrom) } : {}),
      ...(updates.validTo ? { validTo: new Date(updates.validTo) } : {}),
    },
  })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.QUOTE_UPDATED,
    entity: 'Quote',
    entityId: id,
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json(quote)
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !isAdmin((session.user as any).role)) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 403 })
  }

  const user = session.user as any
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Tilbud ID mangler' }, { status: 400 })
  }

  await prisma.quote.delete({ where: { id } })

  await createAuditLog({
    userId: user.id,
    action: AuditActions.QUOTE_DELETED,
    entity: 'Quote',
    entityId: id,
    ipAddress: getIpAddress(req),
  })

  return NextResponse.json({ success: true })
}

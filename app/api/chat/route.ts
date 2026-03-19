import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateChatResponse } from '@/lib/ai'
import { createAuditLog, AuditActions } from '@/lib/audit'
import { getIpAddress } from '@/lib/utils'

// Get or create chat session
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any

  // Get active session with messages
  const chatSession = await prisma.chatSession.findFirst({
    where: { userId: user.id },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(chatSession)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const body = await req.json()
  const { message, sessionId, giveConsent } = body

  // Handle consent
  if (giveConsent) {
    const chatSession = await prisma.chatSession.create({
      data: {
        userId: user.id,
        aiConsent: true,
        aiConsentAt: new Date(),
      },
    })

    await createAuditLog({
      userId: user.id,
      action: AuditActions.CHAT_AI_CONSENT_GIVEN,
      entity: 'ChatSession',
      entityId: chatSession.id,
      ipAddress: getIpAddress(req),
    })

    return NextResponse.json({ sessionId: chatSession.id })
  }

  if (!message || !sessionId) {
    return NextResponse.json({ error: 'Besked og session ID er påkrævet' }, { status: 400 })
  }

  // Verify consent
  const chatSession = await prisma.chatSession.findUnique({
    where: { id: sessionId, userId: user.id },
    include: { messages: { orderBy: { createdAt: 'asc' }, take: 20 } },
  })

  if (!chatSession) {
    return NextResponse.json({ error: 'Chat session ikke fundet' }, { status: 404 })
  }

  if (!chatSession.aiConsent) {
    return NextResponse.json({ error: 'AI samtykke mangler' }, { status: 403 })
  }

  // Save user message
  await prisma.chatMessage.create({
    data: {
      sessionId,
      role: 'user',
      content: message,
      isAiGenerated: false,
    },
  })

  // Get user context for better responses
  const activeCases = await prisma.case.count({
    where: { userId: user.id, status: { notIn: ['DELIVERED'] } },
  })

  // Build message history
  const history = chatSession.messages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }))
  history.push({ role: 'user', content: message })

  // Generate AI response
  let aiResponse: string
  try {
    aiResponse = await generateChatResponse(history, {
      name: user.name || undefined,
      hasActiveCases: activeCases > 0,
      caseCount: activeCases,
    })
  } catch (error) {
    console.error('AI generation error:', error)
    aiResponse =
      'Beklager, jeg kan ikke svare lige nu. Kontakt os venligst på telefon eller via email. Husk: Jeg er en AI-assistent.'
  }

  // Save AI response
  const aiMessage = await prisma.chatMessage.create({
    data: {
      sessionId,
      role: 'assistant',
      content: aiResponse,
      isAiGenerated: true,
    },
  })

  return NextResponse.json({ message: aiMessage })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 })
  }

  const user = session.user as any
  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get('sessionId')

  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID mangler' }, { status: 400 })
  }

  // Only delete own sessions
  const chatSession = await prisma.chatSession.findUnique({
    where: { id: sessionId, userId: user.id },
  })

  if (!chatSession) {
    return NextResponse.json({ error: 'Session ikke fundet' }, { status: 404 })
  }

  await prisma.chatMessage.deleteMany({ where: { sessionId } })
  await prisma.chatSession.delete({ where: { id: sessionId } })

  return NextResponse.json({ success: true })
}

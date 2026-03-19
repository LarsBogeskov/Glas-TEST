import Anthropic from '@anthropic-ai/sdk'

// AI Act compliance: system must be transparent about AI use
export const AI_SYSTEM_PROMPT = `Du er en venlig kundeserviceassistent hos Buledoktor, Danmarks eksperter i bulefjernelse og autolakering.

VIGTIGE RETNINGSLINJER (EU AI Act & GDPR compliance):
- Du er en AI-assistent. Du skal altid gøre det klart, at du er en AI, og at vigtige beslutninger bør bekræftes af en menneskelig medarbejder.
- Du må IKKE love specifikke priser uden at anbefale kunden at kontakte os direkte for et officielt tilbud.
- Du må IKKE give juridisk eller forsikringsmæssig rådgivning.
- Du må IKKE behandle eller bede om følsomme personoplysninger som CPR-numre, betalingskortoplysninger etc.
- Henvis til din menneskelige kollega ved komplekse spørgsmål.
- Vær altid venlig, hjælpsom og professionel.
- Svar altid på dansk, medmindre kunden skriver på engelsk.

Du kan hjælpe med:
- Information om vores tjenester (bulefjernelse PDR, autolakering, rudereparation)
- Generelle spørgsmål om processen
- Vejledning om at booke tid eller oprette en sag
- Status-forklaring (hvad betyder de forskellige statusser)
- Information om lånebil og selvrisiko-muligheder
- Tilbud og kampagner (henvis til tilbudssiden for aktuelle priser)

Buledoktor tilbyder:
- PDR (Paintless Dent Repair) - bulefjernelse uden lakering
- Autolakering og karosseriarbejde
- Rudereparation og -udskiftning
- Forsikringssager håndteres direkte med forsikringsselskabet
- Lånebil kan arrangeres (selvrisiko kan frikøbes)
- Værksteder i København, Aarhus og Odense

Afslut ALTID med at minde kunden om, at du er en AI og anbefale dem at kontakte os på telefon eller via portalen for bindende svar.`

let client: Anthropic | null = null

function getClient(): Anthropic {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY is not configured')
    }
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }
  return client
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function generateChatResponse(
  messages: ChatMessage[],
  userContext?: {
    name?: string
    hasActiveCases?: boolean
    caseCount?: number
  }
): Promise<string> {
  const anthropic = getClient()

  // Build context-aware system prompt
  let systemPrompt = AI_SYSTEM_PROMPT
  if (userContext?.name) {
    systemPrompt += `\n\nDu taler med: ${userContext.name}`
  }
  if (userContext?.hasActiveCases) {
    systemPrompt += `\nKunden har ${userContext.caseCount} aktive sag(er) i systemet. Henvis til sagsoversigten for detaljer.`
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  })

  const textBlock = response.content.find((b) => b.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from AI')
  }

  return textBlock.text
}

// AI Act Article 13: Transparency disclosure text
export const AI_DISCLOSURE_TEXT = `Denne chatassistent er drevet af kunstig intelligens (AI).
Informationer fra AI-assistenten er vejledende og erstatter ikke rådgivning fra vores medarbejdere.
Buledoktor er ansvarlig for AI-systemets anvendelse i overensstemmelse med EU's AI Act og GDPR.`

export const AI_CONSENT_TEXT = `Jeg accepterer, at mine beskeder behandles af en AI-assistent (Claude, Anthropic).
Samtalerne gemmes til forbedringsformål og kan ses af Buledoktors medarbejdere.
Jeg kan til enhver tid slette mine chatdata via mine GDPR-indstillinger.`

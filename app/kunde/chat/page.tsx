'use client'

import { useState, useEffect, useRef } from 'react'
import { AI_DISCLOSURE_TEXT, AI_CONSENT_TEXT } from '@/lib/ai'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  isAiGenerated: boolean
}

export default function ChatPage() {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showConsent, setShowConsent] = useState(false)
  const [consentLoading, setConsentLoading] = useState(false)
  const [initializing, setInitializing] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadSession()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function loadSession() {
    const res = await fetch('/api/chat')
    if (res.ok) {
      const data = await res.json()
      if (data) {
        setSessionId(data.id)
        setMessages(data.messages || [])
        setShowConsent(false)
      } else {
        setShowConsent(true)
      }
    }
    setInitializing(false)
  }

  async function giveConsent() {
    setConsentLoading(true)
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ giveConsent: true }),
    })
    if (res.ok) {
      const data = await res.json()
      setSessionId(data.sessionId)
      setShowConsent(false)
      // Welcome message
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content:
            'Hej! Jeg er Buledoktors AI-assistent. Jeg kan hjælpe dig med spørgsmål om vores services, din bil, bookinger og meget mere. Hvad kan jeg hjælpe dig med? 😊\n\n⚠️ Husk: Jeg er en AI. For bindende svar, kontakt venligst vores medarbejdere direkte.',
          createdAt: new Date().toISOString(),
          isAiGenerated: true,
        },
      ])
    }
    setConsentLoading(false)
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || !sessionId || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      createdAt: new Date().toISOString(),
      isAiGenerated: false,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: input.trim(), sessionId }),
    })

    if (res.ok) {
      const data = await res.json()
      setMessages((prev) => [...prev, data.message])
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: 'Beklager, der opstod en fejl. Prøv igen eller kontakt os direkte.',
          createdAt: new Date().toISOString(),
          isAiGenerated: true,
        },
      ])
    }
    setLoading(false)
  }

  async function deleteSession() {
    if (!sessionId || !confirm('Er du sikker? Dette sletter hele din samtalehistorik.')) return
    await fetch(`/api/chat?sessionId=${sessionId}`, { method: 'DELETE' })
    setSessionId(null)
    setMessages([])
    setShowConsent(true)
  }

  if (initializing) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        Indlæser...
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1>AI Assistent</h1>
          <p className="text-sm text-gray-500 mt-0.5">Drevet af Claude AI · Buledoktor</p>
        </div>
        {sessionId && (
          <button onClick={deleteSession} className="text-sm text-red-500 hover:text-red-700">
            Slet samtale (GDPR)
          </button>
        )}
      </div>

      {/* AI Act disclosure */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <p className="font-medium mb-1">ℹ️ AI-system oplysning (EU AI Act Art. 13)</p>
        <p className="text-xs">{AI_DISCLOSURE_TEXT}</p>
      </div>

      {/* Consent screen */}
      {showConsent && (
        <div className="card space-y-4">
          <h2>Samtykke til AI-assistent</h2>
          <p className="text-sm text-gray-600">
            For at bruge vores AI-assistent, beder vi dig om at bekræfte følgende:
          </p>
          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700">
            {AI_CONSENT_TEXT}
          </div>
          <div className="flex gap-3">
            <button
              onClick={giveConsent}
              disabled={consentLoading}
              className="btn-primary"
            >
              {consentLoading ? 'Godkender...' : 'Jeg accepterer — Start chat'}
            </button>
            <a href="/kunde" className="btn-secondary">
              Afvis
            </a>
          </div>
          <p className="text-xs text-gray-400">
            Du kan til enhver tid slette dine chatdata via GDPR-knappen i chatten.
          </p>
        </div>
      )}

      {/* Chat interface */}
      {sessionId && (
        <div className="card p-0 overflow-hidden">
          {/* Messages */}
          <div className="h-96 overflow-y-auto p-4 space-y-4 chat-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                    msg.role === 'user'
                      ? 'bg-brand-600 text-white rounded-br-sm'
                      : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.isAiGenerated && (
                    <p className="text-xs mt-1 opacity-60">🤖 AI-genereret</p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggested questions */}
          {messages.length === 1 && (
            <div className="px-4 pb-3 flex flex-wrap gap-2">
              {[
                'Hvad er PDR bulefjernelse?',
                'Kan jeg få lånebil?',
                'Hvad koster det?',
                'Hvordan forløber processen?',
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={sendMessage} className="border-t p-3 flex gap-2">
            <input
              type="text"
              className="input flex-1"
              placeholder="Skriv din besked..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              className="btn-primary px-4"
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <p className="text-xs text-center text-gray-400">
        AI-assistenten må ikke give juridisk eller forsikringsmæssig rådgivning.
        Kontakt os på <strong>70 10 20 30</strong> for bindende svar.
      </p>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gdprConsent: false,
    marketingConsent: false,
  })

  function updateForm(key: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Adgangskoderne matcher ikke')
      return
    }
    if (form.password.length < 8) {
      setError('Adgangskoden skal være mindst 8 tegn')
      return
    }
    if (!form.gdprConsent) {
      setError('Du skal acceptere vores persondatapolitik for at oprette en konto')
      return
    }

    setLoading(true)

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        gdprConsent: form.gdprConsent,
        marketingConsent: form.marketingConsent,
      }),
    })

    if (res.ok) {
      router.push('/login?registered=true')
    } else {
      const data = await res.json()
      setError(data.error || 'Der opstod en fejl. Prøv igen.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <span className="text-2xl font-bold text-brand-700">BD</span>
          </div>
          <h1 className="text-3xl font-bold text-white">Buledoktor</h1>
          <p className="text-brand-200 mt-1">Opret kundekonto</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Ny konto</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Fulde navn *</label>
              <input
                type="text"
                className="input"
                value={form.name}
                onChange={(e) => updateForm('name', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Email *</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => updateForm('email', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Telefon</label>
              <input
                type="tel"
                className="input"
                placeholder="+45 XX XX XX XX"
                value={form.phone}
                onChange={(e) => updateForm('phone', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Adgangskode *</label>
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={(e) => updateForm('password', e.target.value)}
                required
                minLength={8}
              />
              <p className="text-xs text-gray-500 mt-1">Mindst 8 tegn</p>
            </div>
            <div>
              <label className="label">Bekræft adgangskode *</label>
              <input
                type="password"
                className="input"
                value={form.confirmPassword}
                onChange={(e) => updateForm('confirmPassword', e.target.value)}
                required
              />
            </div>

            {/* GDPR Consent */}
            <div className="pt-2 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 w-4 h-4 text-brand-600 rounded"
                  checked={form.gdprConsent}
                  onChange={(e) => updateForm('gdprConsent', e.target.checked)}
                  required
                />
                <span className="text-sm text-gray-700">
                  Jeg accepterer Buledoktors{' '}
                  <Link href="/privacy" className="text-brand-600 underline" target="_blank">
                    persondatapolitik
                  </Link>{' '}
                  og behandling af mine personoplysninger i forbindelse med service og reparation. *
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 w-4 h-4 text-brand-600 rounded"
                  checked={form.marketingConsent}
                  onChange={(e) => updateForm('marketingConsent', e.target.checked)}
                />
                <span className="text-sm text-gray-700">
                  Jeg accepterer at modtage nyhedsbreve og tilbud fra Buledoktor (valgfrit)
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn-primary w-full py-3 mt-2"
              disabled={loading || !form.gdprConsent}
            >
              {loading ? 'Opretter konto...' : 'Opret konto'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Har du allerede en konto?{' '}
            <Link href="/login" className="text-brand-600 hover:text-brand-700 font-medium">
              Log ind her
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

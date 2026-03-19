'use client'

import { useState, useEffect } from 'react'
import { CaseStatusLabels, CaseStatusColors, CaseStatusOrder, getCaseProgress, formatDate } from '@/lib/utils'
import type { CaseStatus } from '@prisma/client'

interface Case {
  id: string
  caseNumber: string
  status: CaseStatus
  description: string
  estimatedReady: string | null
  updatedAt: string
  workshop: { name: string; city: string; phone?: string }
  car: { licensePlate: string; make?: string; model?: string } | null
  statusHistory: Array<{ status: CaseStatus; note?: string; createdAt: string }>
}

export default function BilStatusPage() {
  const [cases, setCases] = useState<Case[]>([])
  const [selected, setSelected] = useState<Case | null>(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    loadCases()
  }, [])

  async function loadCases() {
    const res = await fetch('/api/cases')
    if (res.ok) {
      const data = await res.json()
      setCases(data)
      if (data.length === 1) setSelected(data[0])
    }
    setLoading(false)
  }

  async function loadCaseDetails(id: string) {
    const res = await fetch(`/api/cases?id=${id}`)
    if (res.ok) setSelected(await res.json())
  }

  const filtered = cases.filter((c) =>
    query === '' ||
    c.caseNumber.toLowerCase().includes(query.toLowerCase()) ||
    c.car?.licensePlate.toLowerCase().includes(query.toLowerCase())
  )

  const activeCases = cases.filter((c) => c.status !== 'DELIVERED')

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-400">Indlæser...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1>Bil status</h1>
      <p className="text-gray-600">Tjek status på dine biler og se hvornår de er klar.</p>

      {cases.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">🚗</p>
          <p className="text-gray-600 font-medium">Ingen aktive sager</p>
          <p className="text-gray-500 text-sm mt-1">Du har ingen biler i gang hos os</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {/* Case list */}
          <div className="space-y-3">
            {cases.length > 3 && (
              <input
                className="input"
                placeholder="Søg på sagsnummer eller nummerplade..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
            {filtered.map((c) => (
              <button
                key={c.id}
                onClick={() => loadCaseDetails(c.id)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  selected?.id === c.id
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-sm">{c.caseNumber}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {c.car?.make} {c.car?.model} · {c.car?.licensePlate}
                    </p>
                  </div>
                  <span className={`badge text-xs ${CaseStatusColors[c.status]}`}>
                    {CaseStatusLabels[c.status]}
                  </span>
                </div>
                {c.estimatedReady && (
                  <p className="text-xs text-gray-500 mt-2">
                    Klar ca.: <span className="font-medium text-gray-700">{formatDate(c.estimatedReady)}</span>
                  </p>
                )}
              </button>
            ))}
          </div>

          {/* Case detail */}
          <div className="md:col-span-2">
            {selected ? (
              <div className="space-y-4">
                {/* Status card */}
                <div className="card">
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <h2 className="font-bold text-gray-900">{selected.caseNumber}</h2>
                      <p className="text-gray-600 text-sm mt-1">{selected.description}</p>
                    </div>
                    <span className={`badge ${CaseStatusColors[selected.status]}`}>
                      {CaseStatusLabels[selected.status]}
                    </span>
                  </div>

                  {selected.workshop && (
                    <div className="mt-3 pt-3 border-t text-sm text-gray-600">
                      <p>📍 {selected.workshop.name}, {selected.workshop.city}</p>
                      {selected.workshop.phone && <p>📞 {selected.workshop.phone}</p>}
                    </div>
                  )}
                </div>

                {/* Estimated ready */}
                {selected.estimatedReady && (
                  <div className={`card border-l-4 ${
                    selected.status === 'READY'
                      ? 'border-l-green-500 bg-green-50'
                      : 'border-l-brand-500'
                  }`}>
                    {selected.status === 'READY' ? (
                      <div>
                        <p className="font-bold text-green-700 text-lg">🎉 Din bil er klar!</p>
                        <p className="text-green-600 text-sm mt-1">
                          Du kan hente din bil hos {selected.workshop?.name} i dag.
                          Ring til os for at aftale præcis tidspunkt.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600">Forventet klar dato</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {formatDate(selected.estimatedReady)}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Vi kontakter dig når bilen er klar til afhentning
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Progress tracker */}
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-4">Fremskridt</h3>

                  {/* Progress bar */}
                  <div className="h-3 bg-gray-100 rounded-full mb-6">
                    <div
                      className="h-3 bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-700"
                      style={{ width: `${getCaseProgress(selected.status)}%` }}
                    />
                  </div>

                  <div className="space-y-3">
                    {CaseStatusOrder.map((status, idx) => {
                      const currentIdx = CaseStatusOrder.indexOf(selected.status)
                      const isPast = idx < currentIdx
                      const isCurrent = idx === currentIdx
                      const historyEntry = selected.statusHistory?.find((h) => h.status === status)

                      return (
                        <div key={status} className={`flex items-start gap-3 ${isCurrent ? '' : isPast ? 'opacity-60' : 'opacity-30'}`}>
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-sm ${
                            isCurrent
                              ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                              : isPast
                              ? 'bg-brand-200 text-brand-700'
                              : 'bg-gray-100 text-gray-400'
                          }`}>
                            {isPast ? '✓' : idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${isCurrent ? 'text-brand-700' : 'text-gray-700'}`}>
                              {CaseStatusLabels[status as CaseStatus]}
                              {isCurrent && <span className="ml-2 text-xs text-brand-500">(Nuværende)</span>}
                            </p>
                            {historyEntry?.note && (
                              <p className="text-xs text-gray-500 mt-0.5">{historyEntry.note}</p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Contact */}
                <div className="card bg-gray-50">
                  <p className="text-sm text-gray-600">
                    Spørgsmål til din bil? Kontakt dit værksted direkte eller brug vores{' '}
                    <a href="/kunde/chat" className="text-brand-600 underline">AI-assistent</a>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="card text-center py-12 text-gray-400">
                <p>Vælg en sag for at se detaljer</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

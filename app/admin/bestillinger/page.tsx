'use client'

import { useState, useEffect, useCallback } from 'react'
import { CaseStatusLabels, CaseStatusColors, CaseStatusOrder, formatDate, formatDateTime } from '@/lib/utils'
import type { CaseStatus } from '@prisma/client'

interface Case {
  id: string
  caseNumber: string
  status: CaseStatus
  description: string
  estimatedReady: string | null
  notes: string | null
  insuranceCase: boolean
  insuranceRef: string | null
  createdAt: string
  updatedAt: string
  user: { id: string; name: string | null; email: string; phone: string | null }
  workshop: { name: string; city: string } | null
  car: { licensePlate: string; make?: string; model?: string; year?: number } | null
  appointments: Array<{ scheduledAt: string; type: string; loanCar: boolean }>
  _count: { workOrders: number }
}

const statusFilters = [
  { value: '', label: 'Alle' },
  ...CaseStatusOrder.map((s) => ({ value: s, label: CaseStatusLabels[s] })),
]

export default function BestillingerPage() {
  const [cases, setCases] = useState<Case[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Case | null>(null)
  const [updating, setUpdating] = useState(false)
  const [newStatus, setNewStatus] = useState<CaseStatus | ''>('')
  const [estimatedReady, setEstimatedReady] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [updateMsg, setUpdateMsg] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({
      page: String(page),
      ...(status ? { status } : {}),
      ...(search ? { search } : {}),
    })
    const res = await fetch(`/api/admin/orders?${params}`)
    if (res.ok) {
      const data = await res.json()
      setCases(data.cases)
      setTotal(data.total)
    }
    setLoading(false)
  }, [page, status, search])

  useEffect(() => { load() }, [load])

  async function updateCase() {
    if (!selected) return
    setUpdating(true)
    setUpdateMsg('')

    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selected.id,
        ...(newStatus ? { status: newStatus } : {}),
        ...(estimatedReady ? { estimatedReady } : {}),
        ...(adminNotes !== '' ? { notes: adminNotes } : {}),
      }),
    })

    if (res.ok) {
      setUpdateMsg('Sag opdateret')
      load()
      setSelected((prev) => prev ? { ...prev, status: newStatus as CaseStatus || prev.status } : null)
    }
    setUpdating(false)
  }

  function selectCase(c: Case) {
    setSelected(c)
    setNewStatus(c.status)
    setEstimatedReady(c.estimatedReady ? c.estimatedReady.split('T')[0] : '')
    setAdminNotes(c.notes || '')
    setUpdateMsg('')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1>Bestillinger & sager</h1>
        <a href="/admin/bestillinger/ny" className="btn-primary">+ Ny sag (telefon)</a>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          className="input max-w-xs"
          placeholder="Søg sagsnr., navn, nummerplade..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
        />
        <select className="input max-w-xs" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
          {statusFilters.map((f) => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Cases list */}
        <div className="lg:col-span-2 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-gray-400">Indlæser...</div>
          ) : cases.length === 0 ? (
            <div className="card text-center py-8 text-gray-400">Ingen sager fundet</div>
          ) : (
            cases.map((c) => (
              <button
                key={c.id}
                onClick={() => selectCase(c)}
                className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                  selected?.id === c.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-sm">{c.caseNumber}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {c.user.name || c.user.email}
                      {c.car && ` · ${c.car.licensePlate}`}
                    </p>
                  </div>
                  <span className={`badge text-xs flex-shrink-0 ${CaseStatusColors[c.status]}`}>
                    {CaseStatusLabels[c.status]}
                  </span>
                </div>
                {c.estimatedReady && (
                  <p className="text-xs text-gray-400 mt-1">Klar: {formatDate(c.estimatedReady)}</p>
                )}
              </button>
            ))
          )}

          {/* Pagination */}
          {total > 20 && (
            <div className="flex gap-2 justify-center pt-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm py-1">←</button>
              <span className="text-sm text-gray-600 self-center">Side {page}</span>
              <button disabled={cases.length < 20} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm py-1">→</button>
            </div>
          )}
        </div>

        {/* Case detail */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="card space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <h2>{selected.caseNumber}</h2>
                  <span className={`badge ${CaseStatusColors[selected.status]}`}>
                    {CaseStatusLabels[selected.status]}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mt-1">{selected.description}</p>
              </div>

              {/* Customer info */}
              <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1">
                <p className="font-medium">Kundeoplysninger</p>
                <p className="text-gray-600">👤 {selected.user.name || 'Ikke angivet'}</p>
                <p className="text-gray-600">✉️ {selected.user.email}</p>
                {selected.user.phone && <p className="text-gray-600">📞 {selected.user.phone}</p>}
                {selected.car && (
                  <p className="text-gray-600">
                    🚗 {selected.car.make} {selected.car.model} ({selected.car.year}) · {selected.car.licensePlate}
                  </p>
                )}
                {selected.insuranceCase && (
                  <p className="text-gray-600">🛡️ Forsikringssag: {selected.insuranceRef}</p>
                )}
              </div>

              {/* Update status */}
              <div className="space-y-3">
                <p className="font-medium text-sm">Opdater sag</p>

                <div>
                  <label className="label text-xs">Status</label>
                  <select
                    className="input"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as CaseStatus)}
                  >
                    {CaseStatusOrder.map((s) => (
                      <option key={s} value={s}>{CaseStatusLabels[s]}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label text-xs">Forventet klar dato</label>
                  <input
                    type="date"
                    className="input"
                    value={estimatedReady}
                    onChange={(e) => setEstimatedReady(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label text-xs">Interne noter</label>
                  <textarea
                    className="input"
                    rows={3}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Interne noter (vises ikke for kunden)..."
                  />
                </div>

                {updateMsg && (
                  <p className="text-green-600 text-sm">✓ {updateMsg}</p>
                )}

                <button
                  onClick={updateCase}
                  disabled={updating}
                  className="btn-primary w-full"
                >
                  {updating ? 'Opdaterer...' : 'Gem ændringer'}
                </button>
              </div>

              {/* Appointments */}
              {selected.appointments.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-2">Aftaler</p>
                  <div className="space-y-1">
                    {selected.appointments.slice(0, 3).map((apt, i) => (
                      <div key={i} className="flex justify-between text-xs text-gray-600 py-1 border-b last:border-0">
                        <span>
                          {apt.type === 'INITIAL_ASSESSMENT' ? 'Vurdering' : apt.type === 'REPAIR_START' ? 'Reparation' : apt.type === 'PICKUP' ? 'Afhentning' : 'Ekstra arbejde'}
                          {apt.loanCar && ' · 🚗 Lånebil'}
                        </span>
                        <span>{formatDate(apt.scheduledAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-400">
                Oprettet: {formatDateTime(selected.createdAt)} ·
                Opdateret: {formatDateTime(selected.updatedAt)}
              </div>
            </div>
          ) : (
            <div className="card text-center py-16 text-gray-400">
              Vælg en sag fra listen
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

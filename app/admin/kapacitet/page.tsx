'use client'

import { useState, useEffect, useCallback } from 'react'
import { formatDate } from '@/lib/utils'

interface Workshop {
  id: string
  name: string
  city: string
}

interface Capacity {
  id: string
  workshopId: string
  date: string
  totalSlots: number
  availableSlots: number
  workshop: { name: string; city: string }
}

export default function KapacitetPage() {
  const [workshops, setWorkshops] = useState<Workshop[]>([])
  const [capacities, setCapacities] = useState<Capacity[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  // Single day form
  const [singleForm, setSingleForm] = useState({
    workshopId: '',
    date: '',
    totalSlots: 8,
    availableSlots: 8,
  })

  // Bulk form
  const [bulkForm, setBulkForm] = useState({
    workshopId: '',
    fromDate: '',
    toDate: '',
    totalSlots: 8,
    skipWeekends: true,
  })

  // Filter
  const [filterWorkshop, setFilterWorkshop] = useState('')
  const today = new Date()
  const [fromDate] = useState(today.toISOString().split('T')[0])
  const [toDate] = useState(new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ from: fromDate, to: toDate })
    if (filterWorkshop) params.set('workshopId', filterWorkshop)

    const [wRes, cRes] = await Promise.all([
      fetch('/api/workshops'),
      fetch(`/api/admin/capacity?${params}`),
    ])

    if (wRes.ok) setWorkshops(await wRes.json())
    if (cRes.ok) setCapacities(await cRes.json())
    setLoading(false)
  }, [fromDate, toDate, filterWorkshop])

  useEffect(() => { load() }, [load])

  async function saveSingle() {
    setSaving(true)
    setMessage('')
    const res = await fetch('/api/admin/capacity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(singleForm),
    })
    if (res.ok) {
      setMessage('Kapacitet gemt')
      load()
    }
    setSaving(false)
  }

  async function saveBulk() {
    setSaving(true)
    setMessage('')
    const res = await fetch('/api/admin/capacity', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bulkForm),
    })
    if (res.ok) {
      const data = await res.json()
      setMessage(`${data.updated} dage opdateret`)
      load()
    }
    setSaving(false)
  }

  // Group by workshop
  const grouped = capacities.reduce((acc, cap) => {
    const key = cap.workshopId
    if (!acc[key]) acc[key] = { name: cap.workshop.name, city: cap.workshop.city, caps: [] }
    acc[key].caps.push(cap)
    return acc
  }, {} as Record<string, { name: string; city: string; caps: Capacity[] }>)

  return (
    <div className="space-y-6">
      <h1>Kapacitetsstyring</h1>

      {message && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          ✓ {message}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Single day */}
        <div className="card space-y-4">
          <h2>Enkelt dag</h2>
          <div>
            <label className="label">Værksted *</label>
            <select className="input" value={singleForm.workshopId}
              onChange={(e) => setSingleForm(p => ({ ...p, workshopId: e.target.value }))}>
              <option value="">Vælg værksted</option>
              {workshops.map((w) => (
                <option key={w.id} value={w.id}>{w.name}, {w.city}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Dato *</label>
            <input type="date" className="input" value={singleForm.date}
              onChange={(e) => setSingleForm(p => ({ ...p, date: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Total pladser</label>
              <input type="number" className="input" min={0} max={50}
                value={singleForm.totalSlots}
                onChange={(e) => setSingleForm(p => ({ ...p, totalSlots: parseInt(e.target.value) }))} />
            </div>
            <div>
              <label className="label">Ledige pladser</label>
              <input type="number" className="input" min={0}
                value={singleForm.availableSlots}
                onChange={(e) => setSingleForm(p => ({ ...p, availableSlots: parseInt(e.target.value) }))} />
            </div>
          </div>
          <button
            onClick={saveSingle}
            disabled={saving || !singleForm.workshopId || !singleForm.date}
            className="btn-primary w-full"
          >
            {saving ? 'Gemmer...' : 'Gem'}
          </button>
        </div>

        {/* Bulk update */}
        <div className="card space-y-4">
          <h2>Masseindstilling</h2>
          <p className="text-sm text-gray-600">Sæt samme kapacitet for en hel periode</p>
          <div>
            <label className="label">Værksted *</label>
            <select className="input" value={bulkForm.workshopId}
              onChange={(e) => setBulkForm(p => ({ ...p, workshopId: e.target.value }))}>
              <option value="">Alle værksteder</option>
              {workshops.map((w) => (
                <option key={w.id} value={w.id}>{w.name}, {w.city}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Fra dato *</label>
              <input type="date" className="input" value={bulkForm.fromDate}
                onChange={(e) => setBulkForm(p => ({ ...p, fromDate: e.target.value }))} />
            </div>
            <div>
              <label className="label">Til dato *</label>
              <input type="date" className="input" value={bulkForm.toDate}
                onChange={(e) => setBulkForm(p => ({ ...p, toDate: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Total pladser pr. dag</label>
            <input type="number" className="input" min={0} max={50}
              value={bulkForm.totalSlots}
              onChange={(e) => setBulkForm(p => ({ ...p, totalSlots: parseInt(e.target.value) }))} />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="w-4 h-4 text-brand-600 rounded"
              checked={bulkForm.skipWeekends}
              onChange={(e) => setBulkForm(p => ({ ...p, skipWeekends: e.target.checked }))} />
            <span className="text-sm">Spring weekender over</span>
          </label>
          <button
            onClick={saveBulk}
            disabled={saving || !bulkForm.fromDate || !bulkForm.toDate}
            className="btn-primary w-full"
          >
            {saving ? 'Opdaterer...' : 'Opdater periode'}
          </button>
        </div>
      </div>

      {/* Capacity overview */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <h2>Oversigt: Næste 14 dage</h2>
          <select className="input max-w-xs" value={filterWorkshop}
            onChange={(e) => setFilterWorkshop(e.target.value)}>
            <option value="">Alle værksteder</option>
            {workshops.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400">Indlæser...</div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([wId, { name, city, caps }]) => (
              <div key={wId} className="card">
                <h3 className="font-semibold mb-3">{name}, {city}</h3>
                <div className="overflow-x-auto">
                  <div className="flex gap-2 min-w-max">
                    {caps.map((cap) => {
                      const usedPct = cap.totalSlots > 0
                        ? Math.round(((cap.totalSlots - cap.availableSlots) / cap.totalSlots) * 100)
                        : 0
                      const date = new Date(cap.date)
                      return (
                        <div key={cap.id} className="w-16 text-center">
                          <p className="text-xs text-gray-500">
                            {date.toLocaleDateString('da-DK', { weekday: 'short' })}
                          </p>
                          <p className="text-xs text-gray-700 font-medium">
                            {date.toLocaleDateString('da-DK', { day: 'numeric', month: 'short' })}
                          </p>
                          <div className="mt-1 h-12 bg-gray-100 rounded-lg relative overflow-hidden">
                            <div
                              className={`absolute bottom-0 w-full rounded-lg ${
                                usedPct >= 90 ? 'bg-red-400' : usedPct >= 60 ? 'bg-yellow-400' : 'bg-green-400'
                              }`}
                              style={{ height: `${Math.max(usedPct, 5)}%` }}
                            />
                          </div>
                          <p className="text-xs font-medium mt-1 text-gray-700">
                            {cap.availableSlots}/{cap.totalSlots}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

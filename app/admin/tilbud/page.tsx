'use client'

import { useState, useEffect, useCallback } from 'react'
import { formatDate } from '@/lib/utils'

interface Workshop {
  id: string
  name: string
  city: string
}

interface Quote {
  id: string
  title: string
  description: string | null
  department: string | null
  validFrom: string
  validTo: string
  isActive: boolean
  createdAt: string
  content: {
    items: Array<{ label: string; originalPrice: number; discountedPrice: number; note?: string }>
    terms?: string
  }
  workshop: { name: string; city: string } | null
}

const emptyItem = { label: '', originalPrice: 0, discountedPrice: 0, note: '' }

export default function TilbudPage() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [workshops, setWorkshops] = useState<Workshop[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const today = new Date().toISOString().split('T')[0]
  const oneMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const [form, setForm] = useState({
    workshopId: '',
    department: '',
    title: '',
    description: '',
    validFrom: today,
    validTo: oneMonth,
    isActive: true,
    items: [{ ...emptyItem }],
    terms: '',
  })

  const load = useCallback(async () => {
    setLoading(true)
    const [qRes, wRes] = await Promise.all([
      fetch('/api/admin/quotes'),
      fetch('/api/workshops'),
    ])
    if (qRes.ok) setQuotes(await qRes.json())
    if (wRes.ok) setWorkshops(await wRes.json())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function updateItem(idx: number, key: string, value: string | number) {
    setForm((p) => ({
      ...p,
      items: p.items.map((item, i) => i === idx ? { ...item, [key]: value } : item),
    }))
  }

  function addItem() {
    setForm((p) => ({ ...p, items: [...p.items, { ...emptyItem }] }))
  }

  function removeItem(idx: number) {
    setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))
  }

  async function save() {
    setSaving(true)
    setMessage('')

    const body = {
      workshopId: form.workshopId || null,
      department: form.department || null,
      title: form.title,
      description: form.description || null,
      validFrom: form.validFrom,
      validTo: form.validTo,
      isActive: form.isActive,
      content: {
        items: form.items.filter((i) => i.label),
        terms: form.terms || undefined,
      },
    }

    const res = await fetch('/api/admin/quotes', {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingId ? { id: editingId, ...body } : body),
    })

    if (res.ok) {
      setMessage(editingId ? 'Tilbud opdateret' : 'Tilbud oprettet')
      setShowForm(false)
      setEditingId(null)
      load()
    }
    setSaving(false)
  }

  async function toggleActive(q: Quote) {
    await fetch('/api/admin/quotes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: q.id, isActive: !q.isActive }),
    })
    load()
  }

  async function deleteQuote(id: string) {
    if (!confirm('Er du sikker på at du vil slette dette tilbud?')) return
    await fetch(`/api/admin/quotes?id=${id}`, { method: 'DELETE' })
    load()
  }

  function startEdit(q: Quote) {
    setEditingId(q.id)
    setForm({
      workshopId: q.workshop ? workshops.find(w => w.name === q.workshop?.name)?.id || '' : '',
      department: q.department || '',
      title: q.title,
      description: q.description || '',
      validFrom: q.validFrom.split('T')[0],
      validTo: q.validTo.split('T')[0],
      isActive: q.isActive,
      items: q.content.items?.length > 0 ? q.content.items : [{ ...emptyItem }],
      terms: q.content.terms || '',
    })
    setShowForm(true)
  }

  const now = new Date()
  const active = quotes.filter((q) => q.isActive && new Date(q.validFrom) <= now && new Date(q.validTo) >= now)
  const inactive = quotes.filter((q) => !q.isActive || new Date(q.validFrom) > now || new Date(q.validTo) < now)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1>Tilbud & kampagner</h1>
        <button onClick={() => { setShowForm(true); setEditingId(null); setForm(f => ({ ...f, title: '', description: '', items: [{ ...emptyItem }] })) }}
          className="btn-primary">
          + Nyt tilbud
        </button>
      </div>

      {message && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">✓ {message}</div>
      )}

      {/* Create/Edit form */}
      {showForm && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2>{editingId ? 'Rediger tilbud' : 'Nyt tilbud'}</h2>
            <button onClick={() => { setShowForm(false); setEditingId(null) }} className="text-gray-400 hover:text-gray-600">✕</button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Titel *</label>
              <input className="input" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Tilbudstitel" />
            </div>
            <div>
              <label className="label">Afdeling/kategori</label>
              <input className="input" value={form.department} onChange={(e) => setForm(p => ({ ...p, department: e.target.value }))} placeholder="Fx 'PDR', 'Lakering'" />
            </div>
            <div>
              <label className="label">Værksted (tomt = alle)</label>
              <select className="input" value={form.workshopId} onChange={(e) => setForm(p => ({ ...p, workshopId: e.target.value }))}>
                <option value="">Alle værksteder</option>
                {workshops.map((w) => <option key={w.id} value={w.id}>{w.name}, {w.city}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Beskrivelse</label>
              <input className="input" value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div>
              <label className="label">Gyldig fra *</label>
              <input type="date" className="input" value={form.validFrom} onChange={(e) => setForm(p => ({ ...p, validFrom: e.target.value }))} />
            </div>
            <div>
              <label className="label">Gyldig til *</label>
              <input type="date" className="input" value={form.validTo} onChange={(e) => setForm(p => ({ ...p, validTo: e.target.value }))} />
            </div>
          </div>

          {/* Items */}
          <div>
            <label className="label">Tilbudsposter</label>
            <div className="space-y-2">
              {form.items.map((item, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-start">
                  <input className="input col-span-2" placeholder="Ydelse" value={item.label}
                    onChange={(e) => updateItem(i, 'label', e.target.value)} />
                  <input className="input" type="number" placeholder="Orig. pris" value={item.originalPrice}
                    onChange={(e) => updateItem(i, 'originalPrice', parseFloat(e.target.value) || 0)} />
                  <input className="input" type="number" placeholder="Tilb. pris" value={item.discountedPrice}
                    onChange={(e) => updateItem(i, 'discountedPrice', parseFloat(e.target.value) || 0)} />
                  <button onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600 pt-2">✕</button>
                </div>
              ))}
            </div>
            <button onClick={addItem} className="btn-secondary text-sm mt-2">+ Tilføj post</button>
          </div>

          <div>
            <label className="label">Vilkår & betingelser</label>
            <textarea className="input" rows={2} value={form.terms}
              onChange={(e) => setForm(p => ({ ...p, terms: e.target.value }))}
              placeholder="Evt. vilkår for tilbuddet..." />
          </div>

          <label className="flex items-center gap-2">
            <input type="checkbox" className="w-4 h-4 text-brand-600 rounded"
              checked={form.isActive} onChange={(e) => setForm(p => ({ ...p, isActive: e.target.checked }))} />
            <span className="text-sm text-gray-700">Tilbuddet er aktivt og synligt for kunder</span>
          </label>

          <div className="flex gap-3">
            <button onClick={save} disabled={saving || !form.title} className="btn-primary">
              {saving ? 'Gemmer...' : editingId ? 'Gem ændringer' : 'Opret tilbud'}
            </button>
            <button onClick={() => { setShowForm(false); setEditingId(null) }} className="btn-secondary">Annuller</button>
          </div>
        </div>
      )}

      {/* Active quotes */}
      {active.length > 0 && (
        <div>
          <h2 className="mb-3">Aktive tilbud ({active.length})</h2>
          <div className="space-y-3">
            {active.map((q) => <QuoteCard key={q.id} q={q} onEdit={() => startEdit(q)} onToggle={() => toggleActive(q)} onDelete={() => deleteQuote(q.id)} />)}
          </div>
        </div>
      )}

      {/* Inactive */}
      {inactive.length > 0 && (
        <div>
          <h2 className="mb-3 text-gray-500">Inaktive / udløbne tilbud</h2>
          <div className="space-y-3 opacity-60">
            {inactive.map((q) => <QuoteCard key={q.id} q={q} onEdit={() => startEdit(q)} onToggle={() => toggleActive(q)} onDelete={() => deleteQuote(q.id)} />)}
          </div>
        </div>
      )}

      {!loading && quotes.length === 0 && (
        <div className="card text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">🏷️</p>
          <p>Ingen tilbud endnu. Opret dit første tilbud ovenfor.</p>
        </div>
      )}
    </div>
  )
}

function QuoteCard({ q, onEdit, onToggle, onDelete }: {
  q: Quote
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
}) {
  const now = new Date()
  const isExpired = new Date(q.validTo) < now
  const isNotStarted = new Date(q.validFrom) > now

  return (
    <div className={`card border-l-4 ${q.isActive && !isExpired ? 'border-l-green-500' : 'border-l-gray-300'}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3>{q.title}</h3>
            {isExpired && <span className="badge bg-red-100 text-red-700 text-xs">Udløbet</span>}
            {isNotStarted && <span className="badge bg-blue-100 text-blue-700 text-xs">Ikke startet</span>}
            {!q.isActive && !isExpired && !isNotStarted && <span className="badge bg-gray-100 text-gray-600 text-xs">Inaktiv</span>}
            {q.isActive && !isExpired && !isNotStarted && <span className="badge bg-green-100 text-green-700 text-xs">Aktiv</span>}
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            {q.workshop ? `${q.workshop.name}, ${q.workshop.city}` : 'Alle værksteder'}
            {q.department && ` · ${q.department}`}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {formatDate(q.validFrom)} – {formatDate(q.validTo)}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={onEdit} className="btn-secondary text-sm py-1 px-2">Rediger</button>
          <button onClick={onToggle} className={`text-sm py-1 px-2 rounded-lg border ${q.isActive ? 'border-orange-200 text-orange-600 hover:bg-orange-50' : 'border-green-200 text-green-600 hover:bg-green-50'}`}>
            {q.isActive ? 'Deaktiver' : 'Aktiver'}
          </button>
          <button onClick={onDelete} className="text-sm py-1 px-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">Slet</button>
        </div>
      </div>
    </div>
  )
}

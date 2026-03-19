'use client'

import { useState, useEffect, useCallback } from 'react'
import { formatDate } from '@/lib/utils'

interface User {
  id: string
  email: string
  name: string | null
  phone: string | null
  role: string
  gdprConsent: boolean
  gdprConsentAt: string | null
  marketingConsent: boolean
  createdAt: string
  _count: { cases: number; appointments: number }
}

const roleLabels: Record<string, string> = {
  CUSTOMER: 'Kunde',
  WORKSHOP_ADMIN: 'Værkstedsleder',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
}

const roleColors: Record<string, string> = {
  CUSTOMER: 'bg-gray-100 text-gray-700',
  WORKSHOP_ADMIN: 'bg-blue-100 text-blue-700',
  ADMIN: 'bg-orange-100 text-orange-700',
  SUPER_ADMIN: 'bg-red-100 text-red-700',
}

export default function BrugerePage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [selected, setSelected] = useState<User | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState('')
  const [newRole, setNewRole] = useState('')

  const [createForm, setCreateForm] = useState({
    email: '',
    name: '',
    phone: '',
    password: '',
    role: 'CUSTOMER',
  })

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (roleFilter) params.set('role', roleFilter)
    const res = await fetch(`/api/admin/users?${params}`)
    if (res.ok) setUsers(await res.json())
    setLoading(false)
  }, [search, roleFilter])

  useEffect(() => { load() }, [load])

  async function updateRole() {
    if (!selected || !newRole) return
    setUpdating(true)
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selected.id, role: newRole }),
    })
    if (res.ok) {
      setMessage('Rolle opdateret')
      load()
    }
    setUpdating(false)
  }

  async function createUser() {
    setUpdating(true)
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(createForm),
    })
    if (res.ok) {
      setMessage('Bruger oprettet')
      setShowCreate(false)
      load()
    } else {
      const d = await res.json()
      setMessage(`Fejl: ${d.error}`)
    }
    setUpdating(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1>Brugerstyring</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary">+ Opret bruger</button>
      </div>

      {message && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {message}
        </div>
      )}

      {/* Create form */}
      {showCreate && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2>Opret bruger</h2>
            <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600">✕</button>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="label">Email *</label>
              <input className="input" type="email" value={createForm.email}
                onChange={(e) => setCreateForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <label className="label">Navn</label>
              <input className="input" value={createForm.name}
                onChange={(e) => setCreateForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Telefon</label>
              <input className="input" value={createForm.phone}
                onChange={(e) => setCreateForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div>
              <label className="label">Adgangskode *</label>
              <input className="input" type="password" value={createForm.password}
                onChange={(e) => setCreateForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            <div>
              <label className="label">Rolle</label>
              <select className="input" value={createForm.role}
                onChange={(e) => setCreateForm(p => ({ ...p, role: e.target.value }))}>
                <option value="CUSTOMER">Kunde</option>
                <option value="WORKSHOP_ADMIN">Værkstedsleder</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={createUser} disabled={updating || !createForm.email || !createForm.password}
              className="btn-primary">
              {updating ? 'Opretter...' : 'Opret bruger'}
            </button>
            <button onClick={() => setShowCreate(false)} className="btn-secondary">Annuller</button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Søg email, navn, telefon..."
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-xs" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">Alle roller</option>
          {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* User list */}
        <div className="lg:col-span-2 space-y-2">
          {loading ? (
            <div className="text-center py-8 text-gray-400">Indlæser...</div>
          ) : users.length === 0 ? (
            <div className="card text-center py-8 text-gray-400">Ingen brugere fundet</div>
          ) : users.map((u) => (
            <button
              key={u.id}
              onClick={() => { setSelected(u); setNewRole(u.role); setMessage('') }}
              className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                selected?.id === u.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-sm">{u.name || u.email}</p>
                  {u.name && <p className="text-xs text-gray-500">{u.email}</p>}
                  {u.phone && <p className="text-xs text-gray-400">{u.phone}</p>}
                </div>
                <div className="text-right">
                  <span className={`badge text-xs ${roleColors[u.role]}`}>{roleLabels[u.role]}</span>
                  <p className="text-xs text-gray-400 mt-1">{u._count.cases} sager</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* User detail */}
        <div>
          {selected ? (
            <div className="card space-y-4">
              <h2 className="text-base">{selected.name || selected.email}</h2>

              <div className="text-sm space-y-1 text-gray-600">
                <p>✉️ {selected.email}</p>
                {selected.phone && <p>📞 {selected.phone}</p>}
                <p>📅 Oprettet: {formatDate(selected.createdAt)}</p>
                <p>📋 Sager: {selected._count.cases} · Aftaler: {selected._count.appointments}</p>
              </div>

              {/* GDPR info */}
              <div className="bg-gray-50 rounded-xl p-3 text-xs space-y-1">
                <p className="font-medium">GDPR</p>
                <p className={selected.gdprConsent ? 'text-green-600' : 'text-red-600'}>
                  {selected.gdprConsent ? `✓ Samtykke givet ${formatDate(selected.gdprConsentAt)}` : '✗ Intet samtykke'}
                </p>
                <p className={selected.marketingConsent ? 'text-green-600' : 'text-gray-500'}>
                  {selected.marketingConsent ? '✓ Marketing samtykke' : '○ Intet marketing samtykke'}
                </p>
              </div>

              {/* Change role */}
              <div>
                <label className="label text-xs">Ændre rolle</label>
                <select className="input" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                  {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button
                  onClick={updateRole}
                  disabled={updating || newRole === selected.role}
                  className="btn-primary w-full mt-2 text-sm"
                >
                  {updating ? 'Opdaterer...' : 'Gem rolle'}
                </button>
              </div>
            </div>
          ) : (
            <div className="card text-center py-12 text-gray-400 text-sm">
              Vælg en bruger
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-gray-400">
        Total: {users.length} brugere vist · Alle brugerdata behandles i henhold til GDPR
      </p>
    </div>
  )
}

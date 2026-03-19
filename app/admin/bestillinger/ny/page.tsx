'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

// Admin can book on behalf of a customer who called in
export default function NyBestillingPage() {
  const router = useRouter()
  const [workshops, setWorkshops] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [customerEmail, setCustomerEmail] = useState('')
  const [form, setForm] = useState({
    workshopId: '',
    type: 'INITIAL_ASSESSMENT',
    date: '',
    time: '09:00',
    notes: '',
    loanCar: false,
    loanCarExcess: false,
    description: '',
    licensePlate: '',
    carMake: '',
    carModel: '',
    carYear: '',
    insuranceCase: false,
    insuranceRef: '',
    customerName: '',
    customerPhone: '',
  })

  useEffect(() => {
    fetch('/api/workshops').then((r) => r.json()).then(setWorkshops)
  }, [])

  function update(k: string, v: any) {
    setForm((p) => ({ ...p, [k]: v }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Find or create customer
      let userId: string

      const userRes = await fetch(`/api/admin/users?search=${encodeURIComponent(customerEmail)}`)
      if (userRes.ok) {
        const users = await userRes.json()
        const existing = users.find((u: any) => u.email === customerEmail)

        if (existing) {
          userId = existing.id
        } else {
          // Create new customer
          const createRes = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: customerEmail,
              name: form.customerName,
              phone: form.customerPhone,
              password: `Temp${Math.random().toString(36).slice(2)}!`,
              role: 'CUSTOMER',
            }),
          })
          if (!createRes.ok) throw new Error('Kunne ikke oprette kunde')
          const newUser = await createRes.json()
          userId = newUser.id
        }
      } else {
        throw new Error('Kunne ikke søge efter kunde')
      }

      // Create case
      const caseRes = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workshopId: form.workshopId,
          description: form.description,
          licensePlate: form.licensePlate,
          carMake: form.carMake,
          carModel: form.carModel,
          carYear: form.carYear,
          insuranceCase: form.insuranceCase,
          insuranceRef: form.insuranceRef,
          // Override userId via header (admin context)
        }),
      })

      if (!caseRes.ok) throw new Error('Kunne ikke oprette sag')
      const newCase = await caseRes.json()

      // Create appointment
      const scheduledAt = new Date(`${form.date}T${form.time}:00`)
      const aptRes = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workshopId: form.workshopId,
          caseId: newCase.id,
          type: form.type,
          scheduledAt: scheduledAt.toISOString(),
          notes: `Telefonisk booking. ${form.notes}`,
          loanCar: form.loanCar,
          loanCarExcess: form.loanCarExcess,
          targetUserId: userId,
        }),
      })

      if (!aptRes.ok) throw new Error('Kunne ikke oprette aftale')

      router.push('/admin/bestillinger')
    } catch (err: any) {
      setError(err.message)
    }
    setLoading(false)
  }

  const timeSlots = []
  for (let h = 8; h <= 16; h++) {
    timeSlots.push(`${String(h).padStart(2, '0')}:00`)
    if (h < 16) timeSlots.push(`${String(h).padStart(2, '0')}:30`)
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <a href="/admin/bestillinger" className="text-brand-600 hover:text-brand-700 text-sm">← Tilbage</a>
        <h1 className="mt-2">Ny bestilling (telefonisk)</h1>
        <p className="text-gray-600 text-sm mt-1">Opret en booking på vegne af en kunde der ringer ind</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <h2 className="text-base font-semibold mb-4">Kundeoplysninger</h2>
          <div className="space-y-3">
            <div>
              <label className="label">Kundens email *</label>
              <input className="input" type="email" value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)} required placeholder="kunde@email.dk" />
              <p className="text-xs text-gray-500 mt-1">Eksisterende kunder genkendes automatisk</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Navn</label>
                <input className="input" value={form.customerName}
                  onChange={(e) => update('customerName', e.target.value)} placeholder="Fulde navn" />
              </div>
              <div>
                <label className="label">Telefon</label>
                <input className="input" value={form.customerPhone}
                  onChange={(e) => update('customerPhone', e.target.value)} placeholder="+45 XX XX XX XX" />
              </div>
            </div>
          </div>
        </div>

        <hr />

        <div>
          <h2 className="text-base font-semibold mb-4">Bil & skade</h2>
          <div className="space-y-3">
            <div>
              <label className="label">Skadebeskrivelse *</label>
              <textarea className="input" rows={3} value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="Beskriv skaden..." required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Nummerplade</label>
                <input className="input uppercase" value={form.licensePlate}
                  onChange={(e) => update('licensePlate', e.target.value.toUpperCase())} placeholder="AB12345" />
              </div>
              <div>
                <label className="label">Årstal</label>
                <input className="input" type="number" value={form.carYear}
                  onChange={(e) => update('carYear', e.target.value)} placeholder="2020" />
              </div>
              <div>
                <label className="label">Mærke</label>
                <input className="input" value={form.carMake}
                  onChange={(e) => update('carMake', e.target.value)} placeholder="Toyota" />
              </div>
              <div>
                <label className="label">Model</label>
                <input className="input" value={form.carModel}
                  onChange={(e) => update('carModel', e.target.value)} placeholder="Corolla" />
              </div>
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4 text-brand-600 rounded"
                checked={form.insuranceCase} onChange={(e) => update('insuranceCase', e.target.checked)} />
              <span className="text-sm text-gray-700">Forsikringssag</span>
            </label>
            {form.insuranceCase && (
              <input className="input" value={form.insuranceRef}
                onChange={(e) => update('insuranceRef', e.target.value)} placeholder="Forsikringsreference..." />
            )}
          </div>
        </div>

        <hr />

        <div>
          <h2 className="text-base font-semibold mb-4">Tidsbooking</h2>
          <div className="space-y-3">
            <div>
              <label className="label">Værksted *</label>
              <select className="input" value={form.workshopId}
                onChange={(e) => update('workshopId', e.target.value)} required>
                <option value="">Vælg værksted</option>
                {workshops.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}, {w.city}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Type *</label>
              <select className="input" value={form.type} onChange={(e) => update('type', e.target.value)}>
                <option value="INITIAL_ASSESSMENT">Indledende vurdering</option>
                <option value="REPAIR_START">Aflevering til reparation</option>
                <option value="PICKUP">Afhentning</option>
                <option value="ADDITIONAL_WORK">Ekstra arbejde</option>
                <option value="PHONE_CALL">Telefonisk aftale</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Dato *</label>
                <input type="date" className="input" min={minDate} value={form.date}
                  onChange={(e) => update('date', e.target.value)} required />
              </div>
              <div>
                <label className="label">Tidspunkt *</label>
                <select className="input" value={form.time} onChange={(e) => update('time', e.target.value)}>
                  {timeSlots.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4 text-brand-600 rounded"
                  checked={form.loanCar} onChange={(e) => update('loanCar', e.target.checked)} />
                <span className="text-sm">Lånebil</span>
              </label>
              {form.loanCar && (
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="w-4 h-4 text-brand-600 rounded"
                    checked={form.loanCarExcess} onChange={(e) => update('loanCarExcess', e.target.checked)} />
                  <span className="text-sm">Frikøb selvrisiko</span>
                </label>
              )}
            </div>
            <div>
              <label className="label">Interne noter</label>
              <textarea className="input" rows={2} value={form.notes}
                onChange={(e) => update('notes', e.target.value)} placeholder="Evt. noter..." />
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Opretter booking...' : 'Opret booking på vegne af kunde'}
        </button>
      </form>
    </div>
  )
}

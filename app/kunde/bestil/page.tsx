'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Workshop {
  id: string
  name: string
  city: string
  address: string
  capacities?: Array<{ availableSlots: number; totalSlots: number }>
}

interface Case {
  id: string
  caseNumber: string
  status: string
}

export default function BestilPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [workshops, setWorkshops] = useState<Workshop[]>([])
  const [cases, setCases] = useState<Case[]>([])
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    workshopId: '',
    type: 'INITIAL_ASSESSMENT',
    date: '',
    time: '09:00',
    caseId: '',
    notes: '',
    loanCar: false,
    loanCarExcess: false,
    // New case fields
    isNewCase: true,
    description: '',
    licensePlate: '',
    carMake: '',
    carModel: '',
    carYear: '',
    insuranceCase: false,
    insuranceRef: '',
  })

  const [selectedDate, setSelectedDate] = useState('')

  useEffect(() => {
    loadWorkshops()
    loadCases()
  }, [])

  useEffect(() => {
    if (form.workshopId && selectedDate) {
      loadWorkshopsWithCapacity(selectedDate)
    }
  }, [selectedDate])

  async function loadWorkshops() {
    const res = await fetch('/api/workshops')
    if (res.ok) setWorkshops(await res.json())
  }

  async function loadWorkshopsWithCapacity(date: string) {
    const res = await fetch(`/api/workshops?capacity=true&date=${date}`)
    if (res.ok) setWorkshops(await res.json())
  }

  async function loadCases() {
    const res = await fetch('/api/cases')
    if (res.ok) {
      const data = await res.json()
      setCases(data.filter((c: Case) => c.status !== 'DELIVERED'))
    }
  }

  function update(key: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit() {
    setLoading(true)
    setError('')

    try {
      let caseId = form.caseId

      // Create new case if needed
      if (form.isNewCase) {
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
          }),
        })

        if (!caseRes.ok) {
          const d = await caseRes.json()
          throw new Error(d.error || 'Kunne ikke oprette sag')
        }
        const newCase = await caseRes.json()
        caseId = newCase.id
      }

      // Create appointment
      const scheduledAt = new Date(`${form.date}T${form.time}:00`)
      const aptRes = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workshopId: form.workshopId,
          caseId,
          type: form.type,
          scheduledAt: scheduledAt.toISOString(),
          notes: form.notes,
          loanCar: form.loanCar,
          loanCarExcess: form.loanCarExcess,
        }),
      })

      if (!aptRes.ok) {
        const d = await aptRes.json()
        throw new Error(d.error || 'Kunne ikke oprette aftale')
      }

      router.push('/kunde?booked=true')
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  const selectedWorkshop = workshops.find((w) => w.id === form.workshopId)

  // Generate time slots
  const timeSlots = []
  for (let h = 8; h <= 16; h++) {
    timeSlots.push(`${String(h).padStart(2, '0')}:00`)
    if (h < 16) timeSlots.push(`${String(h).padStart(2, '0')}:30`)
  }

  // Min date = tomorrow
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1>Bestil tid</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                s === step
                  ? 'bg-brand-700 text-white'
                  : s < step
                  ? 'bg-brand-200 text-brand-700'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {s < step ? '✓' : s}
            </div>
            {s < 3 && <div className={`h-px w-12 ${s < step ? 'bg-brand-300' : 'bg-gray-200'}`} />}
          </div>
        ))}
        <div className="ml-2 text-sm text-gray-600">
          {step === 1 && 'Vælg værksted & type'}
          {step === 2 && 'Tilvalg'}
          {step === 3 && 'Bekræft'}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Step 1 */}
      {step === 1 && (
        <div className="card space-y-5">
          <h2>Vælg værksted og tidspunkt</h2>

          <div>
            <label className="label">Sag *</label>
            <select className="input" value={form.isNewCase ? 'new' : form.caseId} onChange={(e) => {
              if (e.target.value === 'new') {
                update('isNewCase', true)
                update('caseId', '')
              } else {
                update('isNewCase', false)
                update('caseId', e.target.value)
              }
            }}>
              <option value="new">+ Ny sag / første gang</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.caseNumber}
                </option>
              ))}
            </select>
          </div>

          {form.isNewCase && (
            <>
              <div>
                <label className="label">Beskrivelse af skaden *</label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Beskriv skaden på din bil..."
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Nummerplade *</label>
                  <input className="input uppercase" placeholder="AB12345" value={form.licensePlate}
                    onChange={(e) => update('licensePlate', e.target.value.toUpperCase())} />
                </div>
                <div>
                  <label className="label">Årstal</label>
                  <input className="input" type="number" placeholder="2020" value={form.carYear}
                    onChange={(e) => update('carYear', e.target.value)} />
                </div>
                <div>
                  <label className="label">Mærke</label>
                  <input className="input" placeholder="Toyota" value={form.carMake}
                    onChange={(e) => update('carMake', e.target.value)} />
                </div>
                <div>
                  <label className="label">Model</label>
                  <input className="input" placeholder="Corolla" value={form.carModel}
                    onChange={(e) => update('carModel', e.target.value)} />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-brand-600 rounded"
                  checked={form.insuranceCase} onChange={(e) => update('insuranceCase', e.target.checked)} />
                <span className="text-sm text-gray-700">Dette er en forsikringssag</span>
              </label>
              {form.insuranceCase && (
                <div>
                  <label className="label">Forsikringsnummer/reference</label>
                  <input className="input" placeholder="Forsikringsreference..."
                    value={form.insuranceRef} onChange={(e) => update('insuranceRef', e.target.value)} />
                </div>
              )}
            </>
          )}

          <div>
            <label className="label">Type af besøg *</label>
            <select className="input" value={form.type} onChange={(e) => update('type', e.target.value)}>
              <option value="INITIAL_ASSESSMENT">Indledende vurdering</option>
              <option value="REPAIR_START">Aflevering til reparation</option>
              <option value="PICKUP">Afhentning af bil</option>
              <option value="ADDITIONAL_WORK">Ekstra arbejde</option>
            </select>
          </div>

          <div>
            <label className="label">Værksted *</label>
            <div className="space-y-2">
              {workshops.map((w) => (
                <label key={w.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  form.workshopId === w.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:bg-gray-50'
                }`}>
                  <input type="radio" name="workshop" value={w.id} checked={form.workshopId === w.id}
                    onChange={(e) => update('workshopId', e.target.value)} className="text-brand-600" />
                  <div>
                    <p className="font-medium text-gray-900">{w.name}</p>
                    <p className="text-sm text-gray-500">{w.address}, {w.city}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Dato *</label>
              <input type="date" className="input" min={minDate} value={form.date}
                onChange={(e) => { update('date', e.target.value); setSelectedDate(e.target.value) }} />
            </div>
            <div>
              <label className="label">Tidspunkt *</label>
              <select className="input" value={form.time} onChange={(e) => update('time', e.target.value)}>
                {timeSlots.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {selectedWorkshop?.capacities?.[0] && (
            <div className={`text-sm p-3 rounded-lg ${
              selectedWorkshop.capacities[0].availableSlots > 2
                ? 'bg-green-50 text-green-700'
                : selectedWorkshop.capacities[0].availableSlots > 0
                ? 'bg-yellow-50 text-yellow-700'
                : 'bg-red-50 text-red-700'
            }`}>
              {selectedWorkshop.capacities[0].availableSlots > 0
                ? `✓ ${selectedWorkshop.capacities[0].availableSlots} ledige tider denne dag`
                : '✗ Ingen ledige tider på den valgte dato'}
            </div>
          )}

          <button
            className="btn-primary w-full"
            onClick={() => setStep(2)}
            disabled={!form.workshopId || !form.date || (form.isNewCase && !form.description)}
          >
            Næste →
          </button>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="card space-y-5">
          <h2>Tilvalg</h2>

          <div className="space-y-4">
            <label className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
              form.loanCar ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <div>
                <p className="font-medium text-gray-900">🚗 Lånebil</p>
                <p className="text-sm text-gray-500 mt-0.5">Få en lånebil mens din bil er til reparation</p>
              </div>
              <input type="checkbox" className="w-5 h-5 text-brand-600 rounded"
                checked={form.loanCar} onChange={(e) => {
                  update('loanCar', e.target.checked)
                  if (!e.target.checked) update('loanCarExcess', false)
                }} />
            </label>

            {form.loanCar && (
              <label className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer ml-4 transition-all ${
                form.loanCarExcess ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
              }`}>
                <div>
                  <p className="font-medium text-gray-900">🛡️ Frikøb selvrisiko på lånebil</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Undgå selvrisiko ved skader på lånebilen. Kontakt os for pris.
                  </p>
                </div>
                <input type="checkbox" className="w-5 h-5 text-green-600 rounded"
                  checked={form.loanCarExcess} onChange={(e) => update('loanCarExcess', e.target.checked)} />
              </label>
            )}

            <div>
              <label className="label">Bemærkninger (valgfrit)</label>
              <textarea className="input" rows={3}
                placeholder="Særlige ønsker eller informationer til værkstedet..."
                value={form.notes} onChange={(e) => update('notes', e.target.value)} />
            </div>
          </div>

          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setStep(1)}>← Tilbage</button>
            <button className="btn-primary flex-1" onClick={() => setStep(3)}>Næste →</button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="card space-y-4">
          <h2>Bekræft booking</h2>

          <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Værksted</span>
              <span className="font-medium">{selectedWorkshop?.name}, {selectedWorkshop?.city}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dato & tid</span>
              <span className="font-medium">
                {new Date(`${form.date}T${form.time}`).toLocaleString('da-DK', {
                  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Type</span>
              <span className="font-medium">
                {form.type === 'INITIAL_ASSESSMENT' && 'Indledende vurdering'}
                {form.type === 'REPAIR_START' && 'Aflevering til reparation'}
                {form.type === 'PICKUP' && 'Afhentning'}
                {form.type === 'ADDITIONAL_WORK' && 'Ekstra arbejde'}
              </span>
            </div>
            {form.loanCar && (
              <div className="flex justify-between">
                <span className="text-gray-600">Lånebil</span>
                <span className="font-medium text-green-600">
                  Ja {form.loanCarExcess ? '(selvrisiko frikøbt)' : ''}
                </span>
              </div>
            )}
            {form.notes && (
              <div className="pt-2 border-t">
                <span className="text-gray-600">Bemærkninger: </span>
                <span>{form.notes}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setStep(2)} disabled={loading}>
              ← Tilbage
            </button>
            <button className="btn-primary flex-1" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Booker...' : '✓ Bekræft booking'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

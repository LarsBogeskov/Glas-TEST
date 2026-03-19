'use client'

import { useState } from 'react'

export default function GdprPage() {
  const [exportLoading, setExportLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function exportData() {
    setExportLoading(true)
    const res = await fetch('/api/gdpr')
    if (res.ok) {
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `buledoktor-data-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      setMessage('Dine data er downloadet.')
    }
    setExportLoading(false)
  }

  async function requestDeletion() {
    if (!confirm('Er du sikker? Din anmodning om sletning vil blive behandlet inden for 30 dage.')) return
    setDeleteLoading(true)
    const res = await fetch('/api/gdpr', { method: 'DELETE' })
    if (res.ok) {
      const data = await res.json()
      setMessage(data.message)
    }
    setDeleteLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1>Mine data (GDPR)</h1>
        <p className="text-gray-600 mt-1">
          Administrer dine personoplysninger i overensstemmelse med GDPR
        </p>
      </div>

      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
          {message}
        </div>
      )}

      <div className="card space-y-4">
        <h2>Dine rettigheder</h2>
        <p className="text-sm text-gray-600">
          I henhold til GDPR (Databeskyttelsesforordningen) har du følgende rettigheder:
        </p>

        <div className="grid gap-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="font-medium text-gray-900">📥 Ret til indsigt (Art. 15)</h3>
            <p className="text-sm text-gray-600 mt-1">
              Download alle dine personoplysninger vi har registreret
            </p>
            <button
              onClick={exportData}
              disabled={exportLoading}
              className="btn-secondary mt-3 text-sm"
            >
              {exportLoading ? 'Henter data...' : 'Download mine data'}
            </button>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="font-medium text-gray-900">🗑️ Ret til sletning (Art. 17)</h3>
            <p className="text-sm text-gray-600 mt-1">
              Anmod om sletning af alle dine personoplysninger. Bemærk: Vi er påkrævet at beholde
              visse data af juridiske og regnskabsmæssige årsager.
            </p>
            <button
              onClick={requestDeletion}
              disabled={deleteLoading}
              className="btn-danger mt-3 text-sm"
            >
              {deleteLoading ? 'Sender anmodning...' : 'Anmod om sletning'}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Kontaktoplysninger</h2>
        <div className="text-sm text-gray-600 mt-3 space-y-1">
          <p><strong>Dataansvarlig:</strong> Buledoktor A/S</p>
          <p><strong>CVR:</strong> 12345678</p>
          <p><strong>Adresse:</strong> Industrivej 12, 2100 København Ø</p>
          <p><strong>GDPR kontakt:</strong> gdpr@buledoktor.dk</p>
          <p><strong>DPO:</strong> dpo@buledoktor.dk</p>
        </div>
        <p className="text-xs text-gray-400 mt-4">
          Du har ret til at indgive klage til Datatilsynet: dt@datatilsynet.dk · 33 19 32 00
        </p>
      </div>
    </div>
  )
}

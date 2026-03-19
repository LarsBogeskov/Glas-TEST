'use client'

import { useState, useEffect, useCallback } from 'react'
import { formatDateTime } from '@/lib/utils'

interface LogEntry {
  id: string
  action: string
  entity: string | null
  entityId: string | null
  details: any
  ipAddress: string | null
  createdAt: string
  user: { email: string; name: string | null; role: string } | null
}

const actionColors: Record<string, string> = {
  AUTH: 'bg-gray-100 text-gray-700',
  CASE: 'bg-blue-100 text-blue-700',
  APPOINTMENT: 'bg-green-100 text-green-700',
  WORK_ORDER: 'bg-orange-100 text-orange-700',
  QUOTE: 'bg-purple-100 text-purple-700',
  CAPACITY: 'bg-cyan-100 text-cyan-700',
  USER: 'bg-yellow-100 text-yellow-700',
  GDPR: 'bg-red-100 text-red-700',
  CHAT: 'bg-pink-100 text-pink-700',
}

function getActionColor(action: string): string {
  const prefix = action.split('_')[0]
  return actionColors[prefix] || 'bg-gray-100 text-gray-600'
}

function formatAction(action: string): string {
  return action.replace(/_/g, ' ')
}

export default function LogPage() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const [filters, setFilters] = useState({
    action: '',
    entity: '',
    from: '',
    to: '',
  })

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '50' })
    if (filters.action) params.set('action', filters.action)
    if (filters.entity) params.set('entity', filters.entity)
    if (filters.from) params.set('from', filters.from)
    if (filters.to) params.set('to', filters.to)

    const res = await fetch(`/api/admin/log?${params}`)
    if (res.ok) {
      const data = await res.json()
      setLogs(data.logs)
      setTotal(data.total)
      setTotalPages(data.totalPages)
    }
    setLoading(false)
  }, [page, filters])

  useEffect(() => { load() }, [load])

  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <div>
        <h1>Revisionslog</h1>
        <p className="text-gray-500 text-sm mt-1">{total} hændelser registreret</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid sm:grid-cols-4 gap-3">
          <div>
            <label className="label text-xs">Handling</label>
            <input className="input" placeholder="Fx CASE, AUTH, GDPR..."
              value={filters.action} onChange={(e) => setFilters(p => ({ ...p, action: e.target.value }))} />
          </div>
          <div>
            <label className="label text-xs">Entitet</label>
            <input className="input" placeholder="Fx Case, User..."
              value={filters.entity} onChange={(e) => setFilters(p => ({ ...p, entity: e.target.value }))} />
          </div>
          <div>
            <label className="label text-xs">Fra dato</label>
            <input type="date" className="input"
              value={filters.from} onChange={(e) => setFilters(p => ({ ...p, from: e.target.value }))} />
          </div>
          <div>
            <label className="label text-xs">Til dato</label>
            <input type="date" className="input"
              value={filters.to} onChange={(e) => setFilters(p => ({ ...p, to: e.target.value }))} />
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button onClick={() => setPage(1)} className="btn-primary text-sm">Søg</button>
          <button onClick={() => setFilters({ action: '', entity: '', from: '', to: '' })} className="btn-secondary text-sm">
            Nulstil
          </button>
        </div>
      </div>

      {/* Log table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-3 text-gray-600 font-medium">Tidspunkt</th>
                <th className="text-left p-3 text-gray-600 font-medium">Handling</th>
                <th className="text-left p-3 text-gray-600 font-medium">Bruger</th>
                <th className="text-left p-3 text-gray-600 font-medium">Entitet</th>
                <th className="text-left p-3 text-gray-600 font-medium">IP</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">Indlæser...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">Ingen log-poster fundet</td></tr>
              ) : logs.map((log) => (
                <>
                  <tr key={log.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="p-3 text-gray-600 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                    <td className="p-3">
                      <span className={`badge text-xs ${getActionColor(log.action)}`}>
                        {formatAction(log.action)}
                      </span>
                    </td>
                    <td className="p-3 text-gray-700">
                      {log.user ? (
                        <div>
                          <p className="font-medium">{log.user.name || log.user.email}</p>
                          <p className="text-xs text-gray-400">{log.user.role}</p>
                        </div>
                      ) : (
                        <span className="text-gray-400">System</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-600">
                      {log.entity && (
                        <span>{log.entity} {log.entityId && <span className="text-gray-400 text-xs">#{log.entityId.slice(-8)}</span>}</span>
                      )}
                    </td>
                    <td className="p-3 text-gray-400 text-xs">{log.ipAddress}</td>
                    <td className="p-3">
                      {log.details && (
                        <button
                          onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                          className="text-xs text-brand-600 hover:text-brand-700"
                        >
                          {expanded === log.id ? 'Luk' : 'Detaljer'}
                        </button>
                      )}
                    </td>
                  </tr>
                  {expanded === log.id && log.details && (
                    <tr key={`${log.id}-details`} className="bg-gray-50">
                      <td colSpan={6} className="px-3 py-2">
                        <pre className="text-xs text-gray-600 overflow-auto max-h-32">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-3 border-t bg-gray-50">
            <p className="text-sm text-gray-600">Side {page} af {totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm py-1">← Forrige</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm py-1">Næste →</button>
            </div>
          </div>
        )}
      </div>

      <div className="text-xs text-gray-400">
        Logdata opbevares i henhold til GDPR og slettes efter 3 år.
        Loggen kan bruges som dokumentation ved revisioner og sikkerhedshændelser.
      </div>
    </div>
  )
}

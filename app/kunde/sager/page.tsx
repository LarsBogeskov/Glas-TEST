import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { CaseStatusLabels, CaseStatusColors, CaseStatusOrder, getCaseProgress, formatDate, formatDateTime } from '@/lib/utils'
import Link from 'next/link'
import type { CaseStatus } from '@prisma/client'

export default async function SagerPage({
  searchParams,
}: {
  searchParams: { id?: string }
}) {
  const session = await getServerSession(authOptions)
  const userId = (session!.user as any).id

  if (searchParams.id) {
    // Single case view
    const c = await prisma.case.findFirst({
      where: { id: searchParams.id, userId },
      include: {
        workshop: true,
        car: true,
        appointments: {
          orderBy: { scheduledAt: 'desc' },
          include: { workshop: { select: { name: true } } },
        },
        workOrders: { orderBy: { createdAt: 'desc' } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!c) {
      return (
        <div className="card text-center py-12">
          <p className="text-gray-500">Sag ikke fundet</p>
          <Link href="/kunde/sager" className="btn-secondary mt-4 inline-block">
            ← Tilbage til sager
          </Link>
        </div>
      )
    }

    const progress = getCaseProgress(c.status)
    const currentStep = CaseStatusOrder.indexOf(c.status)
    const pendingWorkOrders = c.workOrders.filter((wo) => wo.status === 'PENDING')

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/kunde/sager" className="text-brand-600 hover:text-brand-700 text-sm">
            ← Alle sager
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-sm text-gray-500">{c.caseNumber}</span>
        </div>

        {/* Case header */}
        <div className="card">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{c.caseNumber}</h1>
              <p className="text-gray-600 mt-1">{c.description}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`badge ${CaseStatusColors[c.status]}`}>
                  {CaseStatusLabels[c.status]}
                </span>
                {c.insuranceCase && (
                  <span className="badge bg-blue-100 text-blue-700">Forsikringssag</span>
                )}
              </div>
            </div>
            <div className="text-right text-sm text-gray-600">
              <p>Oprettet: {formatDate(c.createdAt)}</p>
              {c.estimatedReady && (
                <p className="font-medium text-gray-900 mt-1">
                  Forventet klar: {formatDate(c.estimatedReady)}
                </p>
              )}
            </div>
          </div>

          {c.car && (
            <div className="mt-4 pt-4 border-t flex gap-6 text-sm text-gray-600">
              <span>🚗 {c.car.make} {c.car.model} ({c.car.year})</span>
              <span>📋 {c.car.licensePlate}</span>
              {c.workshop && <span>📍 {c.workshop.name}, {c.workshop.city}</span>}
            </div>
          )}
        </div>

        {/* Progress tracker */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Reparationsforløb</h2>
          <div className="relative">
            {/* Progress bar */}
            <div className="h-2 bg-gray-100 rounded-full mb-6">
              <div
                className="h-2 bg-brand-600 rounded-full animate-progress"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Steps */}
            <div className="grid grid-cols-4 md:grid-cols-8 gap-1">
              {CaseStatusOrder.map((status, idx) => {
                const isPast = idx < currentStep
                const isCurrent = idx === currentStep
                const isFuture = idx > currentStep
                return (
                  <div key={status} className="flex flex-col items-center text-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                        isCurrent
                          ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                          : isPast
                          ? 'bg-brand-200 text-brand-700'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {isPast ? '✓' : idx + 1}
                    </div>
                    <span className={`text-xs leading-tight ${isCurrent ? 'text-brand-700 font-medium' : 'text-gray-500'}`}>
                      {CaseStatusLabels[status as CaseStatus]}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Pending work orders */}
        {pendingWorkOrders.length > 0 && (
          <div className="card border-l-4 border-l-yellow-400">
            <h2 className="font-semibold text-gray-900 mb-3">⚠️ Afventer din godkendelse</h2>
            <p className="text-sm text-gray-600 mb-4">
              Vores værksted har foreslået følgende ekstra arbejde. Godkend eller afvis herunder.
            </p>
            <div className="space-y-3">
              {pendingWorkOrders.map((wo) => (
                <div key={wo.id} className="bg-yellow-50 rounded-lg p-4">
                  <p className="font-medium text-gray-900">{wo.description}</p>
                  {wo.totalPrice && (
                    <p className="text-sm text-gray-600 mt-1">
                      Pris: {wo.totalPrice.toLocaleString('da-DK')} kr.
                    </p>
                  )}
                  <div className="flex gap-2 mt-3">
                    <form action={`/api/work-orders`} method="PATCH">
                      <WorkOrderActions workOrderId={wo.id} />
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status history */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Historik</h2>
          <div className="space-y-3">
            {c.statusHistory.map((h, idx) => (
              <div key={h.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-brand-400 flex-shrink-0 mt-1" />
                  {idx < c.statusHistory.length - 1 && (
                    <div className="w-px flex-1 bg-gray-200 mt-1" />
                  )}
                </div>
                <div className="pb-3">
                  <p className="font-medium text-sm text-gray-900">
                    {CaseStatusLabels[h.status]}
                  </p>
                  {h.note && <p className="text-sm text-gray-600">{h.note}</p>}
                  <p className="text-xs text-gray-400 mt-1">{formatDateTime(h.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Appointments */}
        {c.appointments.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">Aftaler</h2>
            <div className="space-y-2">
              {c.appointments.map((apt) => (
                <div key={apt.id} className="flex justify-between items-center py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {apt.type === 'INITIAL_ASSESSMENT' && 'Indledende vurdering'}
                      {apt.type === 'REPAIR_START' && 'Reparation start'}
                      {apt.type === 'PICKUP' && 'Afhentning'}
                      {apt.type === 'ADDITIONAL_WORK' && 'Ekstra arbejde'}
                    </p>
                    <p className="text-xs text-gray-500">{apt.workshop.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{formatDate(apt.scheduledAt)}</p>
                    <span className={`text-xs ${apt.status === 'CONFIRMED' ? 'text-green-600' : apt.status === 'CANCELLED' ? 'text-red-500' : 'text-yellow-600'}`}>
                      {apt.status === 'CONFIRMED' ? 'Bekræftet' : apt.status === 'CANCELLED' ? 'Annulleret' : 'Afventer'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Cases list
  const cases = await prisma.case.findMany({
    where: { userId },
    include: {
      workshop: { select: { name: true, city: true } },
      car: { select: { licensePlate: true, make: true, model: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1>Mine sager</h1>
        <Link href="/kunde/bestil" className="btn-primary">
          + Ny sag
        </Link>
      </div>

      {cases.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-gray-600 font-medium">Du har ingen sager endnu</p>
          <Link href="/kunde/bestil" className="btn-primary mt-4 inline-block">
            Bestil din første tid
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map((c) => {
            const progress = getCaseProgress(c.status)
            return (
              <Link
                href={`/kunde/sager?id=${c.id}`}
                key={c.id}
                className="card hover:shadow-md transition-shadow block"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold">{c.caseNumber}</span>
                      <span className={`badge ${CaseStatusColors[c.status]}`}>
                        {CaseStatusLabels[c.status]}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-1">{c.description}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {c.car?.make} {c.car?.model} · {c.car?.licensePlate} · {c.workshop?.name}
                    </p>
                    {/* Mini progress */}
                    <div className="h-1.5 bg-gray-100 rounded-full mt-2 max-w-xs">
                      <div
                        className="h-1.5 bg-brand-500 rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right ml-4 flex-shrink-0">
                    {c.estimatedReady ? (
                      <div>
                        <p className="text-xs text-gray-400">Forventet klar</p>
                        <p className="text-sm font-medium">{formatDate(c.estimatedReady)}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">{formatDate(c.createdAt)}</p>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Client component for work order actions
function WorkOrderActions({ workOrderId }: { workOrderId: string }) {
  return (
    <div className="flex gap-2">
      <button
        onClick={async () => {
          await fetch('/api/work-orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: workOrderId, status: 'APPROVED' }),
          })
          window.location.reload()
        }}
        className="btn-primary text-sm py-1.5 px-3"
      >
        Godkend
      </button>
      <button
        onClick={async () => {
          await fetch('/api/work-orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: workOrderId, status: 'REJECTED' }),
          })
          window.location.reload()
        }}
        className="btn-secondary text-sm py-1.5 px-3 text-red-600 border-red-200 hover:bg-red-50"
      >
        Afvis
      </button>
    </div>
  )
}

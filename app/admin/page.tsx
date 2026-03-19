import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { CaseStatusLabels, CaseStatusColors, formatDate } from '@/lib/utils'
import type { CaseStatus } from '@prisma/client'

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [
    totalCases,
    activeCases,
    todayAppointments,
    pendingWorkOrders,
    recentCases,
    capacityToday,
  ] = await Promise.all([
    prisma.case.count(),
    prisma.case.count({ where: { status: { notIn: ['DELIVERED'] } } }),
    prisma.appointment.count({
      where: {
        scheduledAt: { gte: today, lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
        status: { notIn: ['CANCELLED'] },
      },
    }),
    prisma.workOrder.count({ where: { status: 'PENDING' } }),
    prisma.case.findMany({
      where: { status: { notIn: ['DELIVERED'] } },
      include: {
        user: { select: { name: true, email: true } },
        workshop: { select: { name: true, city: true } },
        car: { select: { licensePlate: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 8,
    }),
    prisma.workshopCapacity.findMany({
      where: { date: today },
      include: { workshop: { select: { name: true, city: true } } },
    }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1>Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">
          {new Date().toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <div className="text-3xl font-bold text-brand-700">{activeCases}</div>
          <div className="text-sm text-gray-600 mt-1">Aktive sager</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">{todayAppointments}</div>
          <div className="text-sm text-gray-600 mt-1">Aftaler i dag</div>
        </div>
        <div className="card text-center">
          <div className={`text-3xl font-bold ${pendingWorkOrders > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
            {pendingWorkOrders}
          </div>
          <div className="text-sm text-gray-600 mt-1">Afventer godkendelse</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-gray-700">{totalCases}</div>
          <div className="text-sm text-gray-600 mt-1">Sager i alt</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/bestillinger?new=true" className="btn-primary">
          + Ny sag (telefon)
        </Link>
        <Link href="/admin/kapacitet" className="btn-secondary">
          Juster kapacitet
        </Link>
        <Link href="/admin/tilbud?new=true" className="btn-secondary">
          + Nyt tilbud
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent cases */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2>Aktive sager</h2>
            <Link href="/admin/bestillinger" className="text-sm text-brand-600 hover:text-brand-700">
              Se alle →
            </Link>
          </div>
          <div className="space-y-2">
            {recentCases.map((c) => (
              <div key={c.id} className="card py-3 px-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/admin/bestillinger?id=${c.id}`}
                        className="font-medium text-brand-700 hover:underline text-sm"
                      >
                        {c.caseNumber}
                      </Link>
                      <span className={`badge text-xs ${CaseStatusColors[c.status]}`}>
                        {CaseStatusLabels[c.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {c.user.name || c.user.email} · {c.car?.licensePlate} · {c.workshop?.name}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {c.estimatedReady && (
                      <p className="text-xs text-gray-500">{formatDate(c.estimatedReady)}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Today's capacity */}
        <div>
          <h2 className="mb-3">Kapacitet i dag</h2>
          <div className="space-y-3">
            {capacityToday.length === 0 ? (
              <div className="card text-center py-6 text-gray-400 text-sm">
                Ingen kapacitet sat op for i dag.{' '}
                <Link href="/admin/kapacitet" className="text-brand-600">
                  Administrer kapacitet
                </Link>
              </div>
            ) : (
              capacityToday.map((cap) => {
                const usedPct = Math.round(((cap.totalSlots - cap.availableSlots) / cap.totalSlots) * 100)
                return (
                  <div key={cap.id} className="card py-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-sm">{cap.workshop.name}</p>
                        <p className="text-xs text-gray-500">{cap.workshop.city}</p>
                      </div>
                      <p className="text-sm font-medium">
                        <span className={cap.availableSlots === 0 ? 'text-red-600' : 'text-green-600'}>
                          {cap.availableSlots}
                        </span>
                        <span className="text-gray-400">/{cap.totalSlots}</span>
                      </p>
                    </div>
                    <div className="mt-2 h-2 bg-gray-100 rounded-full">
                      <div
                        className={`h-2 rounded-full ${usedPct >= 90 ? 'bg-red-500' : usedPct >= 60 ? 'bg-yellow-500' : 'bg-green-500'}`}
                        style={{ width: `${usedPct}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{usedPct}% optaget</p>
                  </div>
                )
              })
            )}
            <Link href="/admin/kapacitet" className="btn-secondary w-full text-center block text-sm">
              Administrer kapacitet
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

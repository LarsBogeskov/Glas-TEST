import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { CaseStatusLabels, CaseStatusColors, formatDate } from '@/lib/utils'

export default async function KundeDashboard() {
  const session = await getServerSession(authOptions)
  const userId = (session!.user as any).id

  const [cases, upcomingAppointments, quotes] = await Promise.all([
    prisma.case.findMany({
      where: { userId, status: { notIn: ['DELIVERED'] } },
      include: {
        workshop: { select: { name: true, city: true } },
        car: { select: { licensePlate: true, make: true, model: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 3,
    }),
    prisma.appointment.findMany({
      where: {
        userId,
        scheduledAt: { gte: new Date() },
        status: { notIn: ['CANCELLED'] },
      },
      include: { workshop: { select: { name: true, city: true } } },
      orderBy: { scheduledAt: 'asc' },
      take: 3,
    }),
    prisma.quote.count({
      where: {
        isActive: true,
        validFrom: { lte: new Date() },
        validTo: { gte: new Date() },
      },
    }),
  ])

  const user = session!.user as any
  const firstName = user.name?.split(' ')[0] || 'Kunde'

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="card bg-gradient-to-r from-brand-700 to-brand-600 text-white border-0">
        <h1 className="text-2xl font-bold">Hej {firstName}! 👋</h1>
        <p className="text-brand-100 mt-1">Velkommen til din Buledoktor kundeportal</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/kunde/bestil" className="bg-white text-brand-700 hover:bg-brand-50 font-medium px-4 py-2 rounded-lg text-sm transition-colors">
            + Bestil tid
          </Link>
          <Link href="/kunde/bil-status" className="bg-brand-600 text-white hover:bg-brand-500 font-medium px-4 py-2 rounded-lg text-sm transition-colors border border-brand-500">
            Se bil status
          </Link>
        </div>
      </div>

      {/* Active cases */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Aktive sager</h2>
          <Link href="/kunde/sager" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            Se alle →
          </Link>
        </div>

        {cases.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-500 text-4xl mb-3">🚗</p>
            <p className="text-gray-600 font-medium">Ingen aktive sager</p>
            <p className="text-gray-500 text-sm mt-1">Book en tid for at komme i gang</p>
            <Link href="/kunde/bestil" className="btn-primary mt-4 inline-block">
              Bestil tid
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {cases.map((c) => (
              <Link href={`/kunde/sager?id=${c.id}`} key={c.id} className="card hover:shadow-md transition-shadow block">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{c.caseNumber}</span>
                      <span className={`badge ${CaseStatusColors[c.status]}`}>
                        {CaseStatusLabels[c.status]}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {c.car?.make} {c.car?.model} · {c.car?.licensePlate}
                    </p>
                    <p className="text-sm text-gray-500">{c.workshop?.name}, {c.workshop?.city}</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    {c.estimatedReady && (
                      <p>Klar ca. <span className="font-medium text-gray-700">{formatDate(c.estimatedReady)}</span></p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="card text-center">
          <div className="text-3xl font-bold text-brand-700">{cases.length}</div>
          <div className="text-sm text-gray-600 mt-1">Aktive sager</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-brand-700">{upcomingAppointments.length}</div>
          <div className="text-sm text-gray-600 mt-1">Kommende aftaler</div>
        </div>
        <div className="card text-center col-span-2 md:col-span-1">
          <div className="text-3xl font-bold text-green-600">{quotes}</div>
          <div className="text-sm text-gray-600 mt-1">
            <Link href="/kunde/tilbud" className="hover:text-brand-600">Aktive tilbud</Link>
          </div>
        </div>
      </div>

      {/* Upcoming appointments */}
      {upcomingAppointments.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Kommende aftaler</h2>
          <div className="space-y-3">
            {upcomingAppointments.map((apt) => (
              <div key={apt.id} className="card flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">
                    {apt.type === 'INITIAL_ASSESSMENT' && 'Indledende vurdering'}
                    {apt.type === 'REPAIR_START' && 'Reparation start'}
                    {apt.type === 'PICKUP' && 'Afhentning'}
                    {apt.type === 'ADDITIONAL_WORK' && 'Ekstra arbejde'}
                  </p>
                  <p className="text-sm text-gray-500">{apt.workshop.name}, {apt.workshop.city}</p>
                  {apt.loanCar && <p className="text-xs text-green-600 mt-1">✓ Lånebil inkluderet</p>}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {new Date(apt.scheduledAt).toLocaleDateString('da-DK', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(apt.scheduledAt).toLocaleTimeString('da-DK', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GDPR notice */}
      <div className="text-xs text-gray-400 text-center border-t pt-4">
        Dine data behandles i overensstemmelse med GDPR.{' '}
        <Link href="/kunde/gdpr" className="underline hover:text-gray-600">
          Administrer dine data
        </Link>
      </div>
    </div>
  )
}

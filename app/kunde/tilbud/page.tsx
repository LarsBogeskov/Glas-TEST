import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

export default async function TilbudPage() {
  const now = new Date()
  const quotes = await prisma.quote.findMany({
    where: {
      isActive: true,
      validFrom: { lte: now },
      validTo: { gte: now },
    },
    include: {
      workshop: { select: { name: true, city: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1>Aktuelle tilbud</h1>
        <p className="text-gray-600 mt-1">
          Udnyt vores aktuelle kampagner og tilbud
        </p>
      </div>

      {quotes.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">🏷️</p>
          <p className="text-gray-600 font-medium">Ingen aktuelle tilbud</p>
          <p className="text-gray-500 text-sm mt-1">Kig forbi igen snart - vi har løbende kampagner</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {quotes.map((q) => {
            const content = JSON.parse(q.content) as {
              items?: Array<{ label: string; originalPrice: number; discountedPrice: number; note?: string }>
              terms?: string
            }
            const daysLeft = Math.ceil((new Date(q.validTo).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

            return (
              <div key={q.id} className="card border-t-4 border-t-brand-500 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">{q.title}</h3>
                    {q.workshop ? (
                      <p className="text-sm text-gray-500 mt-0.5">
                        📍 {q.workshop.name}, {q.workshop.city}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500 mt-0.5">
                        📍 Alle værksteder{q.department ? ` · Afdeling: ${q.department}` : ''}
                      </p>
                    )}
                  </div>
                  <span className={`badge text-xs ${daysLeft <= 7 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {daysLeft <= 7 ? `Udløber om ${daysLeft} dage!` : `Gyldig til ${formatDate(q.validTo)}`}
                  </span>
                </div>

                {q.description && (
                  <p className="text-sm text-gray-600 mt-3">{q.description}</p>
                )}

                {content.items && content.items.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {content.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <div>
                          <span className="text-sm font-medium text-gray-900">{item.label}</span>
                          {item.note && <p className="text-xs text-gray-500">{item.note}</p>}
                        </div>
                        <div className="text-right">
                          {item.discountedPrice === 0 && item.originalPrice > 0 ? (
                            <div>
                              <span className="text-sm line-through text-gray-400">
                                {item.originalPrice.toLocaleString('da-DK')} kr.
                              </span>
                              <span className="text-sm font-bold text-green-600 ml-2">GRATIS</span>
                            </div>
                          ) : item.discountedPrice < item.originalPrice ? (
                            <div>
                              <span className="text-sm line-through text-gray-400">
                                {item.originalPrice.toLocaleString('da-DK')} kr.
                              </span>
                              <span className="text-sm font-bold text-brand-600 ml-2">
                                {item.discountedPrice.toLocaleString('da-DK')} kr.
                              </span>
                            </div>
                          ) : item.originalPrice === 0 ? (
                            <span className="text-sm text-gray-500">Pris aftales</span>
                          ) : (
                            <span className="text-sm font-medium">
                              {item.originalPrice.toLocaleString('da-DK')} kr.
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {content.terms && (
                  <p className="text-xs text-gray-400 mt-3">{content.terms}</p>
                )}

                <div className="mt-4">
                  <Link href="/kunde/bestil" className="btn-primary text-sm">
                    Bestil tid og udnyt tilbuddet →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

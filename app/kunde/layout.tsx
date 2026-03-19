import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Role } from '@prisma/client'
import CustomerNav from '@/components/customer/CustomerNav'

export default async function KundeLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // Admins go to admin portal
  if ((session.user as any)?.role !== Role.CUSTOMER) {
    redirect('/admin')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CustomerNav user={session.user as any} />
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useState } from 'react'

interface Props {
  user: { name?: string | null; email?: string | null; role?: string }
}

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/bestillinger', label: 'Bestillinger', icon: '📋' },
  { href: '/admin/kapacitet', label: 'Kapacitet', icon: '📅' },
  { href: '/admin/tilbud', label: 'Tilbud', icon: '🏷️' },
  { href: '/admin/brugere', label: 'Brugere', icon: '👥' },
  { href: '/admin/log', label: 'Log', icon: '📝' },
]

export default function AdminNav({ user }: Props) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const roleLabel = user.role === 'SUPER_ADMIN' ? 'Super Admin' : user.role === 'WORKSHOP_ADMIN' ? 'Værkstedsleder' : 'Admin'

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">BD</span>
            </div>
            <div>
              <span className="font-semibold text-lg hidden sm:block">Buledoktor</span>
              <span className="text-gray-400 text-xs hidden sm:block">Admin</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <span className="mr-1">{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
          </div>

          {/* User & logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm text-gray-200">{user.name || user.email}</p>
              <p className="text-xs text-gray-400">{roleLabel}</p>
            </div>
            <Link
              href="/kunde"
              className="text-gray-400 hover:text-white text-xs px-2 py-1 rounded hover:bg-gray-800"
            >
              Kundevisning
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-gray-300 hover:text-white text-sm px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors"
            >
              Log ud
            </button>

            {/* Mobile menu */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-800"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="lg:hidden pb-3 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  {item.icon} {item.label}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </nav>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useState } from 'react'

interface Props {
  user: { name?: string | null; email?: string | null }
}

const navItems = [
  { href: '/kunde', label: 'Oversigt', icon: '🏠' },
  { href: '/kunde/sager', label: 'Mine sager', icon: '📋' },
  { href: '/kunde/bestil', label: 'Bestil tid', icon: '📅' },
  { href: '/kunde/bil-status', label: 'Bil status', icon: '🚗' },
  { href: '/kunde/tilbud', label: 'Tilbud', icon: '🏷️' },
  { href: '/kunde/chat', label: 'Chat', icon: '💬' },
]

export default function CustomerNav({ user }: Props) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="bg-brand-800 text-white shadow-lg">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/kunde" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-brand-800 font-bold text-sm">BD</span>
            </div>
            <span className="font-semibold text-lg hidden sm:block">Buledoktor</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/kunde' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-700 text-white'
                      : 'text-brand-100 hover:bg-brand-700 hover:text-white'
                  }`}
                >
                  <span className="mr-1">{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
          </div>

          {/* User menu */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-brand-200 text-sm">{user.name || user.email}</span>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="text-brand-200 hover:text-white text-sm px-3 py-2 rounded-lg hover:bg-brand-700 transition-colors"
            >
              Log ud
            </button>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-brand-700"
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
          <div className="md:hidden pb-3 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/kunde' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-brand-700 text-white' : 'text-brand-100 hover:bg-brand-700'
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

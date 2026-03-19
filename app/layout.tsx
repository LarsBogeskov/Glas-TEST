import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'Buledoktor Kundeportal',
  description: 'Din portal til bulefjernelse og autolakering hos Buledoktor',
  robots: 'noindex, nofollow', // Portal is not public
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="da">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

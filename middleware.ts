import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname

    // Admin routes require admin role
    if (pathname.startsWith('/admin')) {
      const role = (token as any)?.role
      if (!['ADMIN', 'SUPER_ADMIN', 'WORKSHOP_ADMIN'].includes(role)) {
        return NextResponse.redirect(new URL('/kunde', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname
        // Public paths
        if (
          pathname.startsWith('/login') ||
          pathname.startsWith('/register') ||
          pathname.startsWith('/privacy') ||
          pathname.startsWith('/api/auth') ||
          pathname.startsWith('/api/register')
        ) {
          return true
        }
        return !!token
      },
    },
  }
)

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
}

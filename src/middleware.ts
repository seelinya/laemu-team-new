import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE } from '@/lib/session'

// Grobe Zugriffskontrolle: Ohne Sitzungs-Cookie wird /admin auf /login
// umgeleitet. Die kryptografische Prüfung des Cookies erfolgt serverseitig
// (Node-Runtime) in getCurrentUser().
export function middleware(req: NextRequest) {
  const hasSession = Boolean(req.cookies.get(SESSION_COOKIE)?.value)
  const { pathname } = req.nextUrl

  if (pathname.startsWith('/admin') && !hasSession) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  if (pathname === '/login' && hasSession) {
    const url = req.nextUrl.clone()
    url.pathname = '/admin'
    url.search = ''
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/login'],
}

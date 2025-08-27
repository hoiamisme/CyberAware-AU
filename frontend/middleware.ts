// middleware.ts - Next.js middleware untuk security (simplified)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Rate limiting storage (in production, use Redis)
const rateLimitStore = new Map()

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const userAgent = request.headers.get('user-agent') || ''
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
  
  // Apply security headers to all responses
  const response = NextResponse.next()
  
  // Basic security headers
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  
  // Basic rate limiting untuk API endpoints saja
  if (pathname.startsWith('/api/')) {
    const key = `${ip}-api`
    const now = Date.now()
    const windowStart = now - 60000 // 1 minute window
    
    if (!rateLimitStore.has(key)) {
      rateLimitStore.set(key, [])
    }
    
    const requests = rateLimitStore.get(key).filter((time: number) => time > windowStart)
    
    if (requests.length >= 100) { // 100 requests per minute - lebih toleran
      console.log(`🚫 Rate limit exceeded: ${ip} - ${pathname}`)
      return new NextResponse('Too Many Requests', { status: 429 })
    }
    
    requests.push(now)
    rateLimitStore.set(key, requests)
  }
  
  // Block hanya path yang benar-benar sensitif
  const blockedPaths = [
    '/.env',
    '/node_modules',
    '/.git'
  ]
  
  if (blockedPaths.some(blocked => pathname.startsWith(blocked))) {
    console.log(`🚫 Blocked access to sensitive path: ${pathname}`)
    return new NextResponse('Not Found', { status: 404 })
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}

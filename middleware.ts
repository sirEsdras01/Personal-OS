import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  
  // COMENTA TEMPORALMENTE LA AUTENTICACIÓN PARA PROBAR
  // const supabase = createMiddlewareClient({ req, res })
  // const { data: { session } } = await supabase.auth.getSession()
  // if (req.nextUrl.pathname.startsWith('/dashboard') && !session) {
  //   const redirectUrl = new URL('/', req.url)
  //   return NextResponse.redirect(redirectUrl)
  // }

  return res
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
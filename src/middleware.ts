import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  try {
    // 1. Verificar sesión activa
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    // 2. Verificar usuario autenticado
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    // Logs para depuración
    console.log('[Middleware] Ruta solicitada:', req.nextUrl.pathname);
    console.log('[Middleware] Sesión activa:', !!session);
    console.log('[Middleware] Usuario detectado:', user?.email);

    // 3. Redirigir si no está autenticado
    if ((!session || !user) && req.nextUrl.pathname.startsWith('/dashboard')) {
      console.log('[Middleware] Redirigiendo a /login');
      return NextResponse.redirect(new URL('/login', req.url));
    }
  } catch (error) {
    console.error('[Middleware] Error:', error);
    if (req.nextUrl.pathname.startsWith('/dashboard')) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ['/dashboard/:path*'],
};

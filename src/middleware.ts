import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { cookies } from 'next/headers';

// Configuración de rutas
const ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  AUTH_CALLBACK: '/auth/callback',
  PUBLIC: ['/login', '/signup', '/auth', '/forgot-password'],
  PROTECTED: ['/dashboard'],
  IGNORE: [
    '/_next',
    '/api/auth',
    '/static',
    '/favicon.ico',
    '/images',
    '/api/webhooks',
  ],
} as const;

function isDashboardRoute(pathname: string) {
  return pathname === '/dashboard' || pathname.startsWith('/dashboard/');
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Ignorar rutas específicas que no requieren procesamiento de autenticación
  if (
    ROUTES.IGNORE.some((route) => pathname.startsWith(route)) ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Crear respuesta y cliente Supabase
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  try {
    // Obtener sesión
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // Logs detallados solo en desarrollo
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Middleware] Ruta: ${pathname}`);
      console.log(`[Middleware] Sesión: ${session ? 'Activa' : 'Inactiva'}`);
      console.log(
        `[Middleware] Usuario: ${session?.user?.email || 'No autenticado'}`
      );
    }

    // Determinar si la ruta actual es pública o protegida
    const isPublic = ROUTES.PUBLIC.some((route) => pathname.startsWith(route));
    const isProtected = isDashboardRoute(pathname);
    const isAuthenticated = !!session;

    // 1. Manejar rutas públicas
    if (isPublic) {
      // Redirigir usuarios autenticados que intentan acceder a rutas públicas
      if (
        isAuthenticated &&
        (pathname === ROUTES.LOGIN || pathname === ROUTES.SIGNUP)
      ) {
        const dashboardUrl = new URL(ROUTES.DASHBOARD, req.url);
        return NextResponse.redirect(dashboardUrl);
      }
      return res;
    }

    // 2. Manejar rutas protegidas (dashboard y subrutas)
    if (isProtected) {
      // Si no está autenticado, redirigir al login
      if (!isAuthenticated) {
        if (process.env.NODE_ENV === 'development') {
          console.log('[Middleware] No autenticado, redirigiendo a login');
        }
        return redirectToLogin(req);
      }
      if (process.env.NODE_ENV === 'development') {
        console.log('[Middleware] Acceso permitido a dashboard');
      }
      return res;
    }

    // 3. Para cualquier otra ruta, permitir el acceso
    return res;
  } catch (error) {
    console.error('[Middleware] Error inesperado:', error);

    // En caso de error, redirigir al login si es una ruta protegida
    if (isDashboardRoute(pathname)) {
      return redirectToLogin(req);
    }

    return res;
  }
}

/**
 * Redirige a la página de login con la URL de redirección
 */
function redirectToLogin(req: NextRequest): NextResponse {
  const loginUrl = new URL(ROUTES.LOGIN, req.url);

  // Solo agregar la redirección si no es una ruta de autenticación
  if (!req.nextUrl.pathname.startsWith(ROUTES.LOGIN)) {
    loginUrl.searchParams.set('redirectedFrom', req.nextUrl.pathname);
  }

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/auth|images/).*)'],
};

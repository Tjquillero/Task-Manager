import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    const error = requestUrl.searchParams.get('error');
    const errorDescription = requestUrl.searchParams.get('error_description');
    const redirectedFrom = requestUrl.searchParams.get('redirectedFrom') || '/dashboard';

    console.log('Auth callback triggered with:', { code, error, errorDescription, redirectedFrom });

    // Si hay un error en los parámetros, redirigir con el mensaje de error
    if (error) {
      console.error('Error en parámetros de autenticación:', { error, errorDescription });
      return NextResponse.redirect(
        new URL(
          `/login?error=auth-failed&message=${encodeURIComponent(errorDescription || error)}`,
          request.url
        )
      );
    }

    // Si no hay código, redirigir al login
    if (!code) {
      console.error('No se proporcionó código de autenticación');
      return NextResponse.redirect(
        new URL('/login?error=no-auth-code', request.url)
      );
    }

    // Intercambiar el código por una sesión
    try {
      const supabase = await createClient();
      const { error: authError } = await supabase.auth.exchangeCodeForSession(code);
      
      if (authError) {
        console.error('Error al intercambiar código por sesión:', authError);
        throw authError;
      }

      console.log('Autenticación exitosa, redirigiendo a:', redirectedFrom);
      
      // Redirigir a la ruta solicitada después de la autenticación exitosa
      const redirectUrl = new URL(redirectedFrom, request.url);
      const response = NextResponse.redirect(redirectUrl);
      
      // Asegurarse de que las cookies se envíen correctamente
      response.headers.set('Cache-Control', 'no-store');
      
      return response;
      
    } catch (exchangeError) {
      console.error('Error en el intercambio de código por sesión:', exchangeError);
      throw exchangeError;
    }
    
  } catch (error) {
    console.error('Error en el callback de autenticación:', error);
    
    // Redirigir a la página de login con el mensaje de error
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'auth-callback-failed');
    loginUrl.searchParams.set('message', encodeURIComponent(errorMessage));
    
    return NextResponse.redirect(loginUrl);
  }
}

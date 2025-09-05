// src/components/AuthProvider.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Spin } from 'antd';

// Rutas públicas que no requieren autenticación
const PUBLIC_ROUTES = [
  '/login',
  '/signup',
  '/auth/callback',
  '/_next',
  '/static',
  '/Mantenix/favicon.ico',
];

// Función para verificar si la ruta es pública
const isPublicRoute = (pathname: string | null): boolean => {
  if (!pathname) return false;
  return PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
};

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);

  // Verificar la autenticación del usuario
  const verifyAuth = useCallback(async () => {
    if (isPublicRoute(pathname)) {
      console.log('🔍 Ruta pública, omitiendo verificación de autenticación');
      return true;
    }

    try {
      console.log('🔍 Verificando autenticación...');

      // Obtener la sesión actual
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        console.error('❌ Error al obtener la sesión:', sessionError);
        return false;
      }

      console.log('📝 Estado de sesión:', session ? 'Activa' : 'Inactiva');

      // Si no hay sesión, redirigir a login
      if (!session) {
        console.log('🔒 No hay sesión activa, redirigiendo a login');
        const redirectUrl = pathname
          ? `${pathname}${
              searchParams.toString() ? `?${searchParams.toString()}` : ''
            }`
          : '/dashboard';
        router.push(`/login?redirectedFrom=${encodeURIComponent(redirectUrl)}`);
        return false;
      }

      // Verificar el usuario
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        console.error('❌ No se pudo obtener el usuario:', userError?.message);
        router.push('/login');
        return false;
      }

      console.log('✅ Usuario autenticado:', user.email);
      return true;
    } catch (error) {
      console.error('❌ Error al verificar autenticación:', error);
      router.push('/login');
      return false;
    }
  }, [pathname, router, searchParams]);

  // Efecto para manejar la verificación de autenticación
  useEffect(() => {
    let mounted = true;

    const handleAuthCheck = async () => {
      if (!mounted) return;

      try {
        setLoading(true);
        const isAuthenticated = await verifyAuth();

        if (!mounted) return;

        console.log(
          '🔍 Resultado de verificación de autenticación:',
          isAuthenticated
        );

        // Si la ruta es pública, permitir el acceso
        if (isPublicRoute(pathname)) {
          console.log('🔓 Ruta pública, acceso permitido');
          setLoading(false);
          return;
        }

        // Si no está autenticado, redirigir a login
        if (!isAuthenticated) {
          console.log('🔒 No autenticado, redirigiendo a login');
          const redirectUrl = pathname
            ? `${pathname}${
                searchParams.toString() ? `?${searchParams.toString()}` : ''
              }`
            : '/dashboard';
          router.push(
            `/login?redirectedFrom=${encodeURIComponent(redirectUrl)}`
          );
          return;
        }

        console.log('✅ Usuario autenticado, acceso permitido');
      } catch (error) {
        console.error('❌ Error en verificación de autenticación:', error);
        router.push('/login');
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    handleAuthCheck();

    // Suscribirse a cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event: string) => {
      if (!mounted) return;

      console.log('🔄 Cambio de estado de autenticación:', event);

      // Manejar eventos específicos
      if (event === 'SIGNED_OUT') {
        console.log('👋 Sesión cerrada, redirigiendo a login');
        router.push('/login');
      }
      // Actualizar el estado cuando se inicia sesión
      else if (event === 'SIGNED_IN') {
        console.log('🔑 Usuario autenticado, redirigiendo a dashboard');
        const redirectedFrom = new URLSearchParams(window.location.search).get(
          'redirectedFrom'
        );
        router.push(redirectedFrom || '/dashboard');
      }
    });

    // Limpieza al desmontar
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [pathname, router, searchParams, verifyAuth]);

  // Mostrar un indicador de carga mientras se verifica la autenticación
  if (loading) {
    return (
      <div className='flex flex-col items-center justify-center min-h-screen bg-gray-50'>
        <Spin spinning={true} tip='Verificando autenticación...' size='large'>
          <div style={{ minHeight: 64 }} />
        </Spin>
      </div>
    );
  }

  return <>{children}</>;
}

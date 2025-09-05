'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import supabase from '@/lib/supabase/client';
import { TaskSyncProvider } from './TaskSyncContext';
import Sidebar from './components/Sidebar';
import Image from 'next/image';
import { Spin } from 'antd';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    // Verificar la sesión inicial inmediatamente
    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (mounted) {
          if (!session) {
            if (pathname !== '/login') router.replace('/login');
          } else {
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Error checking session:', error);
        if (pathname !== '/login') router.replace('/login');
      }
    };

    checkSession();

    // Escuchar cambios en el estado de autenticación
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        if (!session) {
          if (pathname !== '/login') router.replace('/login');
        } else if (
          event === 'SIGNED_IN' ||
          event === 'TOKEN_REFRESHED' ||
          event === 'INITIAL_SESSION'
        ) {
          setLoading(false);
        }
      }
    );

    // Limpiar la suscripción cuando el componente se desmonte
    return () => {
      mounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, [router, pathname]);

  if (loading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-center'>
          <Spin spinning={true} tip='Verificando sesión...' size='large'>
            <div style={{ minHeight: 48 }} />
          </Spin>
        </div>
      </div>
    );
  }

  return (
    <TaskSyncProvider>
      <div className='flex h-screen font-sans'>
        {/* Sidebar responsive */}
        <Sidebar />

        {/* Main content */}
        <main className='flex-1 overflow-y-auto md:ml-0'>
          {/* Header para mobile */}
          <div className='md:hidden flex items-center gap-3 px-4 py-2 border-b border-gray-200 bg-white sticky top-0 z-40'>
            <img
              src='/Mantenix/Mantenix.png'
              alt='Mantenix'
              width={36}
              height={36}
              className='rounded-lg'
            />
            <span className='text-lg font-bold text-gray-900'>Mantenix</span>
          </div>
          {/* Padding top para el botón móvil en pantallas pequeñas */}
          <div className='md:hidden h-16'></div>
          {children}
        </main>
      </div>
    </TaskSyncProvider>
  );
}

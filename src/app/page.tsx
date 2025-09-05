'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase/client';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      console.log('Redirección Home: usuario detectado:', user);
      if (user) {
        router.replace('/dashboard');
      } else {
        router.push('/login');
      }
    };

    checkUser();
  }, [router]);

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <div className='text-center'>
        <h1 className='text-4xl font-bold text-gray-900 mb-4'>Mantenix</h1>
        <p className='text-gray-600'>Cargando...</p>
      </div>
    </div>
  );
}

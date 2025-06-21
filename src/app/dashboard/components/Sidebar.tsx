// src/components/Sidebar.tsx
'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';

export default function Sidebar() {
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserEmail(user.email || '');
    });
  }, []);

  return (
    <div className='w-64 bg-gray-800 text-white p-4'>
      <div className='mb-6'>
        <h2 className='text-xl font-bold'>Task Manager</h2>
        <p className='text-sm text-gray-400'>{userEmail}</p>
      </div>

      <nav>
        <ul className='space-y-2'>
          <li>
            <Link
              href='/dashboard'
              className='block p-2 hover:bg-gray-700 rounded'>
              Mis Proyectos
            </Link>
          </li>
          <li>
            <Link
              href='/dashboard/settings'
              className='block p-2 hover:bg-gray-700 rounded'>
              Configuración
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase/client';
import Link from 'next/link';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${location.origin}/dashboard`, // 👈 Redirige tras confirmar email
      },
    });

    if (error) {
      alert('Error: ' + error.message);
    } else {
      alert('¡Registro exitoso! Revisa tu email para confirmar.');
      router.push('/dashboard'); // 👈 Redirige mientras se confirma
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 p-4'>
      <div className='bg-white rounded-lg shadow-sm w-full max-w-md p-8'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-gray-900 mb-2'>Regístrate</h1>
          <p className='text-gray-600'>
            ¿Ya tienes cuenta?{' '}
            <Link
              href='/login'
              className='text-primary hover:underline font-medium'>
              Inicia sesión
            </Link>
          </p>
        </div>

        <form onSubmit={handleSignUp} className='space-y-4'>
          <div>
            <label
              htmlFor='email'
              className='block text-sm font-medium text-gray-700 mb-1'>
              Email *
            </label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent'
              placeholder='Email'
              required
            />
          </div>

          <div>
            <label
              htmlFor='password'
              className='block text-sm font-medium text-gray-700 mb-1'>
              Contraseña *
            </label>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent'
              placeholder='Contraseña'
              required
            />
          </div>

          <div className='flex justify-center'>
            <button
              type='submit'
              className='bg-primary hover:bg-primary-dark text-white font-medium py-2 px-8 rounded-lg'>
              Registrarse
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

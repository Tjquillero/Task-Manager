'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createPagesBrowserClient } from '@supabase/auth-helpers-nextjs';
import Link from 'next/link';

const supabase = createPagesBrowserClient();

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter(); // 👈 Inicializar router

  // Redirigir si ya está autenticado (incluye login social)
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      console.log('Usuario detectado en useEffect:', user);
      if (user) {
        router.push('/dashboard');
      }
    };
    checkSession();
    // También puedes suscribirte a cambios de sesión si quieres más inmediatez
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        console.log('Cambio de sesión detectado:', session);
        if (session?.user) {
          router.push('/dashboard');
        }
      }
    );
    return () => {
      listener?.subscription.unsubscribe();
    };
  }, [router]);

  // 2. Modificar handleLogin para redirigir
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    const {
      data: { user },
    } = await supabase.auth.getUser();
    console.log('Usuario después de login:', user);
    if (error) {
      alert('Error: ' + error.message);
    } else {
      window.location.href = '/dashboard'; // Forzar recarga completa
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 p-4'>
      <div className='bg-white rounded-lg shadow-sm w-full max-w-md p-8'>
        {/* Título y enlace de registro */}
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-gray-900 mb-2'>
            Iniciar sesión
          </h1>
          <p className='text-gray-600'>
            ¿Es tu primera vez?{' '}
            <Link
              href='/signup'
              className='text-primary hover:underline font-medium'>
              Regístrate
            </Link>
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleLogin} className='space-y-4'>
          {/* Campo Email */}
          <div>
            <label
              htmlFor='email'
              className='block text-sm font-medium text-gray-700 mb-1'>
              Email *
            </label>
            <input
              id='email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent'
              placeholder='Email'
              required
            />
          </div>

          {/* Campo Contraseña */}
          <div>
            <label
              htmlFor='password'
              className='block text-sm font-medium text-gray-700 mb-1'>
              Contraseña *
            </label>
            <input
              id='password'
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent'
              placeholder='Contraseña'
              required
            />
          </div>

          {/* Botón de Iniciar Sesión (centrado) */}
          <div className='flex justify-center'>
            <button
              type='submit'
              className='bg-primary hover:bg-primary-dark text-white font-medium py-2 px-8 rounded-lg'>
              Iniciar sesión
            </button>
          </div>

          {/* Enlace "¿Olvidaste la contraseña?" (centrado) */}
          <div className='text-center'>
            <Link
              href='/forgot-password'
              className='text-sm text-primary hover:underline'>
              ¿Olvidaste la contraseña?
            </Link>
          </div>
        </form>

        {/* Separador */}
        <div className='flex items-center my-6'>
          <div className='flex-grow border-t border-gray-300'></div>
          <span className='mx-4 text-gray-500'>o conéctate con</span>
          <div className='flex-grow border-t border-gray-300'></div>
        </div>

        {/* Botones de OAuth (centrados) */}
        <div className='flex flex-col items-center gap-2'>
          <button
            onClick={() =>
              supabase.auth.signInWithOAuth({ provider: 'google' })
            }
            className='flex items-center gap-2 bg-white border border-gray-300 text-gray-700 font-medium py-2 px-6 rounded-lg hover:bg-gray-50 w-full justify-center'>
            <img src='/google-icon.svg' alt='Google' className='w-5 h-5' />
            Google
          </button>
          <button
            onClick={() =>
              supabase.auth.signInWithOAuth({ provider: 'github' })
            }
            className='flex items-center gap-2 bg-white border border-gray-300 text-gray-700 font-medium py-2 px-6 rounded-lg hover:bg-gray-50 w-full justify-center'>
            <img src='/github-icon.svg' alt='GitHub' className='w-5 h-5' />
            GitHub
          </button>
        </div>
      </div>
    </div>
  );
}

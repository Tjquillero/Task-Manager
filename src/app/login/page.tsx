'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';

type AuthError = {
  message: string;
  status?: number;
  error?: string;
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginDisabled, setLoginDisabled] = useState(false);
  const [rateLimitTimeout, setRateLimitTimeout] =
    useState<NodeJS.Timeout | null>(null);
  const [authErrorMsg, setAuthErrorMsg] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get('redirectedFrom') || '/dashboard';

  useEffect(() => {
    let mounted = true;
    const checkSession = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (mounted && sessionData?.session?.user) {
          router.replace(redirectedFrom);
        }
      } catch {
        // No mostrar error visual aquí
      }
    };
    checkSession();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        router.replace(redirectedFrom);
      }
    });
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [router, redirectedFrom]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErrorMsg(null);
    if (!email || !password) {
      setAuthErrorMsg('Por favor ingresa tu correo y contraseña');
      toast.error('Por favor ingresa tu correo y contraseña');
      return;
    }
    if (loginDisabled) return;
    try {
      setLoginDisabled(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (data?.session) {
        window.location.href = redirectedFrom;
      } else {
        throw new Error(
          'No se pudo iniciar sesión. Por favor, intenta de nuevo.'
        );
      }
    } catch (error) {
      const authError = error as AuthError;
      let errorMessage =
        'Error al iniciar sesión. Por favor, verifica tus credenciales.';
      if (authError.message?.includes('Invalid login credentials')) {
        errorMessage = 'Correo o contraseña incorrectos';
      } else if (authError.message?.includes('Email not confirmed')) {
        errorMessage =
          'Por favor, verifica tu correo electrónico antes de iniciar sesión.';
      } else if (authError.message?.includes('rate limit')) {
        errorMessage =
          'Has realizado demasiados intentos. Espera unos segundos antes de volver a intentarlo.';
        if (rateLimitTimeout) clearTimeout(rateLimitTimeout);
        const timeout = setTimeout(() => setLoginDisabled(false), 10000);
        setRateLimitTimeout(timeout);
      }
      setAuthErrorMsg(errorMessage);
      toast.error(errorMessage);
    } finally {
      if (!rateLimitTimeout) setLoginDisabled(false);
    }
  };

  return (
    <div className='min-h-screen flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8'>
        {authErrorMsg && (
          <div className='mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-center'>
            {authErrorMsg}
          </div>
        )}
        <div className='flex flex-col items-center justify-center mb-2'>
          <Image
            src='/Mantenix/Mantenix.png'
            alt='Mantenix'
            width={80}
            height={80}
            className='mb-2 rounded-lg'
            priority
          />
          <h1 className='text-3xl font-extrabold text-gray-900 text-center'>
            Mantenix
          </h1>
          <p className='mt-2 text-gray-500 text-center text-sm'>
            Sistema integral de gestión de mantenimiento y proyectos
          </p>
        </div>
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
        <form onSubmit={handleEmailLogin} className='space-y-4'>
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
              className={`bg-primary hover:bg-primary-dark text-white font-medium py-2 px-8 rounded-lg ${
                loginDisabled ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              disabled={loginDisabled}>
              {loginDisabled ? 'Espera...' : 'Iniciar sesión'}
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

        {/* Separador y botones de OAuth deshabilitados temporalmente */}
        {/*
          <div className='flex items-center my-6'>
            <div className='flex-grow border-t border-gray-300'></div>
            <span className='mx-4 text-gray-500'>o conéctate con</span>
            <div className='flex-grow border-t border-gray-300'></div>
          </div>

          <div className='flex flex-col items-center gap-2'>
            <button
              onClick={() =>
                supabase.auth.signInWithOAuth({ provider: 'google' })
              }
              className='flex items-center gap-2 bg-white border border-gray-300 text-gray-400 font-medium py-2 px-6 rounded-lg cursor-not-allowed w-full justify-center opacity-50'
              disabled>
              <Image src='/google-icon.svg' alt='Google' width={20} height={20} />
              Google (próximamente)
            </button>
            <button
              onClick={() =>
                supabase.auth.signInWithOAuth({ provider: 'github' })
              }
              className='flex items-center gap-2 bg-white border border-gray-300 text-gray-400 font-medium py-2 px-6 rounded-lg cursor-not-allowed w-full justify-center opacity-50'
              disabled>
              <Image src='/github-icon.svg' alt='GitHub' width={20} height={20} />
              GitHub (próximamente)
            </button>
          </div>
          */}
      </div>
    </div>
  );
}

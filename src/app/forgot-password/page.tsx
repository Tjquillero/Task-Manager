'use client';
import { useState } from 'react';
import supabase from '@/lib/supabase/client';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    });
    if (error) {
      setError(error.message);
    } else {
      setMessage('Revisa tu correo para restablecer la contraseña.');
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 p-4'>
      <div className='bg-white rounded-lg shadow-sm w-full max-w-md p-8'>
        <h1 className='text-2xl font-bold mb-6 text-center'>
          Recuperar contraseña
        </h1>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label
              htmlFor='email'
              className='block text-sm font-medium text-gray-700 mb-1'>
              Email
            </label>
            <input
              id='email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent'
              placeholder='Tu correo'
              required
            />
          </div>
          <button
            type='submit'
            className='bg-primary hover:bg-primary-dark text-white font-medium py-2 px-8 rounded-lg w-full'>
            Enviar enlace
          </button>
        </form>
        {message && (
          <p className='text-green-600 mt-4 text-center'>{message}</p>
        )}
        {error && <p className='text-red-600 mt-4 text-center'>{error}</p>}
        <div className='mt-4 text-center'>
          <Link href='/login' className='text-primary hover:underline'>
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import supabase from '@/lib/supabase/client';

export default function CreateProjectForm() {
  const [projectName, setProjectName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación básica
    if (projectName.trim().length < 3) {
      alert('El nombre debe tener al menos 3 caracteres');
      return;
    }

    // Obtener usuario actual
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Insertar proyecto en Supabase
    const { data, error } = await supabase
      .from('projects')
      .insert([
        {
          name: projectName,
          user_id: user.id,
        },
      ])
      .select(); // ← ¡Importante! Para recibir el proyecto creado

    if (error) {
      alert('Error: ' + error.message);
    } else {
      setProjectName(''); // Limpiar el input
      window.location.reload(); // Actualizar la lista (luego lo mejoraremos)
    }
  };

  return (
    <form onSubmit={handleSubmit} className='mb-8'>
      <input
        type='text'
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
        placeholder='Nombre del proyecto'
        className='border p-2 rounded mr-2 w-64'
        required
      />
      <button
        type='submit'
        className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700'>
        Crear
      </button>
    </form>
  );
}

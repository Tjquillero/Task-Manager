'use client';
import { useState } from 'react';
import supabase from '@/lib/supabase/client';

export default function CreateProjectForm({
  onProjectCreated,
}: {
  onProjectCreated: (project: any) => void;
}) {
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !projectName.trim()) return;

    const { data, error } = await supabase
      .from('projects')
      .insert([{ name: projectName, user_id: user.id }])
      .select()
      .single();

    if (error) {
      alert('Error: ' + error.message);
    } else if (data) {
      setProjectName('');
      onProjectCreated(data);
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className='mb-8'>
      <div className='flex gap-2'>
        <input
          type='text'
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder='Nombre del proyecto'
          className='flex-1 border p-2 rounded'
          required
          minLength={3}
        />
        <button
          type='submit'
          disabled={loading}
          className='bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50'>
          {loading ? 'Creando...' : 'Crear'}
        </button>
      </div>
    </form>
  );
}

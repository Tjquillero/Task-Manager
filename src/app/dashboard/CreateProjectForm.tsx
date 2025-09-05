'use client';
import { useState } from 'react';
import { createProject, NewProjectData } from '../../lib/supabase/projects';
import toast from 'react-hot-toast';

export default function CreateProjectForm({
  onProjectCreated,
}: {
  onProjectCreated: (project: NewProjectData) => void;
}) {
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validación básica
    if (projectName.trim().length < 3) {
      toast.error('El nombre del proyecto debe tener al menos 3 caracteres');
      return;
    }
    
    setLoading(true);
    try {
      const newProject = await createProject(projectName.trim());
      toast.success(`Proyecto "${newProject.name}" creado con éxito`);
      setProjectName('');
      onProjectCreated(newProject);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al crear el proyecto.';
      toast.error(errorMessage);
      console.error('Error al crear proyecto:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm mb-8">
      <h2 className="text-lg font-semibold mb-3">Crear nuevo proyecto</h2>
      <form onSubmit={handleSubmit}>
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
            className='bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50 hover:bg-blue-700 transition-colors'>
            {loading ? 'Creando...' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  );
}
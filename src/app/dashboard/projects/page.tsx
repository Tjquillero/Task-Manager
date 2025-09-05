'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase/client';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import { createProject } from '@/lib/supabase/projects';

interface Project {
  id: string;
  nombre: string;
  descripcion?: string;
  creado_en: string;
  usuario_id: string;
  status: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('proyectos')
        .select('*')
        .order('creado_en', { ascending: false });

      if (error) {
        console.error('Error fetching projects:', error);
        toast.error('Error al cargar proyectos');
        return;
      }

      setProjects(data || []);
    } catch (error) {
      console.error('Error in fetchProjects:', error);
      toast.error('Error inesperado al cargar proyectos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) {
      toast.error('El nombre del proyecto es requerido');
      return;
    }

    try {
      const newProject = await createProject(
        newProjectName.trim(),
        newProjectDescription.trim()
      );
      toast.success(`Proyecto "${newProject.nombre}" creado con éxito`);
      setShowCreateModal(false);
      setNewProjectName('');
      setNewProjectDescription('');
      await fetchProjects();

      // Redirigir al nuevo proyecto
      if (newProject) {
        router.push(`/dashboard/projects/${newProject.id}`);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al crear el proyecto.';
      console.error('Error creating project:', error);
      toast.error(errorMessage);
    }
  };

  const handleDeleteProject = async (
    projectId: string,
    projectName: string
  ) => {
    if (
      !window.confirm(
        `¿Estás seguro de que quieres eliminar el proyecto "${projectName}"? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    try {
      // Primero eliminar todas las tareas del proyecto
      const { error: tasksError } = await supabase
        .from('tareas')
        .delete()
        .eq('proyecto_id', projectId);

      if (tasksError) {
        console.error('Error deleting tasks:', tasksError);
        toast.error('Error al eliminar tareas del proyecto');
        return;
      }

      // Luego eliminar el proyecto
      const { error } = await supabase
        .from('proyectos')
        .delete()
        .eq('id', projectId);

      if (error) {
        console.error('Error deleting project:', error);
        toast.error('Error al eliminar proyecto: ' + error.message);
        return;
      }

      toast.success('Proyecto eliminado exitosamente');
      await fetchProjects();
    } catch (error) {
      console.error('Error in handleDeleteProject:', error);
      toast.error('Error inesperado al eliminar proyecto');
    }
  };

  if (loading) {
    return (
      <div className='p-6'>
        <div className='flex flex-col items-center justify-center h-64 animate-pulse'>
          <div className='h-8 w-1/3 bg-gray-200 rounded mb-4' />
          <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
          <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
          <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
        </div>
      </div>
    );
  }

  return (
    <div className='p-6'>
      <Toaster position='top-right' />

      {/* Header */}
      <div className='flex justify-between items-center mb-8'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 mb-2'>Proyectos</h1>
          <p className='text-gray-600'>Gestiona todos tus proyectos y tareas</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className='bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition-colors'>
          + Nuevo Proyecto
        </button>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className='text-center py-12'>
          <div className='w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4'>
            <svg
              className='w-12 h-12 text-gray-400'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2'
              />
            </svg>
          </div>
          <h3 className='text-lg font-medium text-gray-900 mb-2'>
            No hay proyectos
          </h3>
          <p className='text-gray-500 mb-4'>
            Crea tu primer proyecto para comenzar a gestionar tareas
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className='bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium'>
            Crear Proyecto
          </button>
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {projects.map((project) => (
            <div
              key={project.id}
              className='bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow'>
              <div className='p-6'>
                <div className='flex justify-between items-start mb-4'>
                  <h3 className='text-xl font-bold text-gray-900 truncate'>
                    <Link
                      href={`/dashboard/projects/${project.id}`}
                      className='hover:underline text-blue-700'>
                      {project.nombre}
                    </Link>
                  </h3>
                  <button
                    onClick={() =>
                      handleDeleteProject(project.id, project.nombre)
                    }
                    className='text-red-500 hover:text-red-700 p-1 rounded-md hover:bg-red-50 transition-colors'
                    title='Eliminar proyecto'>
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'>
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                      />
                    </svg>
                  </button>
                </div>

                {project.descripcion && (
                  <p className='text-gray-600 mb-4 line-clamp-2'>
                    {project.descripcion}
                  </p>
                )}

                <div className='flex items-center justify-between mb-4'>
                  <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800'>
                    {project.status}
                  </span>
                  <span className='text-xs text-gray-500'>
                    {new Date(project.creado_en).toLocaleDateString('es-ES')}
                  </span>
                </div>

                <div className='flex gap-2'>
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className='flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-2 px-4 rounded-lg font-medium transition-colors'>
                    Ver Proyecto
                  </Link>
                  <Link
                    href={`/dashboard/projects/${project.id}?view=kanban`}
                    className='bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors'
                    title='Ver Kanban'>
                    📋
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative'>
            <button
              className='absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold'
              onClick={() => {
                setShowCreateModal(false);
                setNewProjectName('');
                setNewProjectDescription('');
              }}
              aria-label='Cerrar'>
              ×
            </button>

            <h2 className='text-xl font-bold mb-6 text-gray-800'>
              Crear Nuevo Proyecto
            </h2>

            <div className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Nombre del Proyecto *
                </label>
                <input
                  type='text'
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Nombre del proyecto'
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Descripción (opcional)
                </label>
                <textarea
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'
                  rows={3}
                  placeholder='Descripción del proyecto'
                  value={newProjectDescription}
                  onChange={(e) => setNewProjectDescription(e.target.value)}
                />
              </div>

              <button
                className='bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg w-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={handleCreateProject}
                disabled={!newProjectName.trim()}>
                Crear Proyecto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
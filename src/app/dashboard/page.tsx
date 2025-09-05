'use client';

import { useEffect, useState, useCallback } from 'react';
import CreateProjectForm from './CreateProjectForm';
import Link from 'next/link';
// Import using a slightly different path to help TS resolve the module
import {
  fetchUserProjects,
  Project,
  NewProjectData,
} from '../../lib/supabase/projects';

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userProjects = await fetchUserProjects();
      setProjects(userProjects);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Error desconocido';
      console.error('Failed to fetch projects:', errorMessage);
      setError(errorMessage);
      setProjects([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleProjectCreated = (_project: NewProjectData) => {
    fetchProjects();
  };

  return (
    <div className='max-w-4xl mx-auto p-4 md:p-6'>
      <h1 className='text-2xl font-bold mb-6'>Mis Proyectos</h1>
      <CreateProjectForm onProjectCreated={handleProjectCreated} />
      {loading ? (
        <p className='text-gray-500'>Cargando proyectos...</p>
      ) : (
        <>
          {error && (
            <div className='text-red-500 bg-red-50 p-4 rounded mb-4'>
              <p>Error al cargar los proyectos: {error}</p>
            </div>
          )}
          {projects.length === 0 && !error ? (
            <p className='text-gray-500'>No tienes proyectos aún.</p>
          ) : (
            <ul className='space-y-4'>
              {projects.map((project) => (
                <li
                  key={project.id}
                  className='border rounded p-4 bg-white shadow'>
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className='text-lg font-semibold text-blue-700 hover:underline'>
                    {project.name}
                  </Link>
                  {project.description && (
                    <p className='text-sm text-gray-600 mt-1'>
                      {project.description}
                    </p>
                  )}
                  <div className='flex justify-between items-center mt-2'>
                    <div className='flex flex-col text-xs'>
                      <span className='text-gray-400'>
                        Creado:{' '}
                        {new Date(project.created_at).toLocaleDateString()}
                      </span>
                      <span className='text-gray-400'>
                        Actualizado:{' '}
                        {new Date(project.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className='flex gap-2'>
                      {project.is_owner && (
                        <span className='text-xs px-2 py-1 rounded bg-green-100 text-green-800'>
                          Propietario
                        </span>
                      )}
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          project.user_role === 'Admin'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                        {project.user_role}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
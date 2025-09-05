'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import supabase from '@/lib/supabase/client';
import { useTasksSWR } from '@/lib/supabase/tasks';
import { useTaskSync } from '../../../dashboard/TaskSyncContext';
import ActivityProgressPanel from './components/ActivityProgressPanel';
// importación eliminada: ahora se usa el tipo centralizado de tareas

const CustomGantt = dynamic(
  () => import('./components/CustomGantt/CustomGantt'),
  {
    loading: () => <div>Cargando Gantt...</div>,
    ssr: false,
  }
);

const KanbanBoard = dynamic(() => import('./components/KanbanBoard'), {
  loading: () => <div>Cargando Kanban...</div>,
  ssr: false,
});

const Tabs = dynamic(() => import('./Tabs'), {
  loading: () => <div>Cargando pestañas...</div>,
  ssr: false,
});

const SidebarEstadoProyecto = dynamic(
  () => import('./components/SidebarEstadoProyecto'),
  {
    loading: () => <div>Cargando sidebar...</div>,
    ssr: false,
  }
);

const TaskCalendar = dynamic(() => import('./components/TaskCalendar'), {
  loading: () => <div>Cargando calendario...</div>,
  ssr: false,
});

const ResourceManagement = dynamic(
  () => import('@/components/resource/ResourceManagement'),
  {
    loading: () => <div>Cargando gestión de recursos...</div>,
    ssr: false,
  }
);

function ErrorFallback({
  error,
  resetErrorBoundary,
}: {
  error: Error;
  resetErrorBoundary: () => void;
}) {
  return (
    <div
      role='alert'
      className='p-4 bg-red-100 border border-red-400 text-red-700 rounded'>
      <p>Algo salió mal:</p>
      <pre className='whitespace-pre-wrap'>{error.message}</pre>
      <button
        onClick={resetErrorBoundary}
        className='mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600'>
        Reintentar
      </button>
    </div>
  );
}

function EmptyProjectView() {
  const [showModal, setShowModal] = useState(false);
  return (
    <>
      <div className='flex flex-col items-center justify-center py-16'>
        <p className='text-lg text-gray-500 mb-4'>
          Este proyecto aún no tiene tareas.
        </p>
        <button
          className='px-6 py-2 bg-blue-600 text-white rounded font-semibold shadow hover:bg-blue-700 transition-colors'
          onClick={() => setShowModal(true)}>
          Crear primera tarea
        </button>
      </div>
      {showModal && <KanbanBoard tasks={[]} />}
    </>
  );
}

export default function ProjectPage() {
  const params = useParams<{ projectId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { triggerReload } = useTaskSync();
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [activities, setActivities] = useState<{ id: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Eliminar proyecto
  const handleDeleteProject = async () => {
    if (
      !window.confirm(
        '¿Estás seguro de que quieres eliminar este proyecto? Esta acción no se puede deshacer.'
      )
    )
      return;
    try {
      // Eliminar todas las actividades asociadas (las tareas se eliminan en cascada)
      const { error: activitiesError } = await supabase
        .from('actividades')
        .delete()
        .eq('proyecto_id', projectId);
      if (activitiesError) {
        setError('Error al eliminar actividades del proyecto');
        return;
      }
      // Eliminar el proyecto
      const { error: projectError } = await supabase
        .from('proyectos')
        .delete()
        .eq('id', projectId);
      if (projectError) {
        setError('Error al eliminar el proyecto');
        return;
      }
      // Redirigir al listado de proyectos
      window.location.href = '/dashboard/projects';
    } catch {
      setError('Error inesperado al eliminar el proyecto');
    }
  };

  // Get projectId from params
  const projectId = useMemo(() => {
    try {
      const { projectId } = params;
      if (!projectId) {
        throw new Error('Project ID is missing');
      }
      return Array.isArray(projectId) ? projectId[0] : projectId;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
      return '';
    }
  }, [params]);

  // State management
  const {
    data: tasks,
    isLoading: loading,
    error: tasksError,
  } = useTasksSWR(projectId);

  // Determine active tab from URL params
  const tabParam = searchParams.get('tab');
  const viewParam = searchParams.get('view');

  const activeTab = useMemo(() => {
    if (tabParam === 'gantt') return 'gantt';
    if (tabParam === 'calendario') return 'calendario';
    if (tabParam === 'colaboradores') return 'colaboradores';
    if (viewParam === 'kanban') return 'tablero';
    return 'tablero'; // default view
  }, [tabParam, viewParam]);

  // Obtener nombre y descripción del proyecto al montar
  useEffect(() => {
    async function fetchProjectData() {
      if (!projectId) return;
      const { data, error } = await supabase
        .from('proyectos')
        .select('nombre, descripcion')
        .eq('id', projectId)
        .single();
      if (error || !data) {
        setError(`Proyecto con ID ${projectId} no encontrado.`);
        setTimeout(() => router.push('/dashboard/projects'), 3000);
      } else {
        setProjectName(data.nombre || '');
        setProjectDescription(data.descripcion || '');
      }
    }
    fetchProjectData();
  }, [projectId, router]);

  useEffect(() => {
    async function fetchActivities() {
      if (!projectId) return;
      const { data, error } = await supabase
        .from('actividades')
        .select('id')
        .eq('proyecto_id', projectId);
      if (!error && data) {
        setActivities(data);
      }
    }
    fetchActivities();
  }, [projectId]);

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      {error ? (
        <div className='p-4 text-red-600'>
          <h2 className='text-xl font-bold'>Error</h2>
          <p>{error}</p>
        </div>
      ) : loading ? (
        <div>Cargando proyecto...</div>
      ) : tasksError ? (
        <div className='p-4 text-red-600'>
          <h2 className='text-xl font-bold'>Error</h2>
          <p>
            {tasksError instanceof Error
              ? tasksError.message
              : String(tasksError)}
          </p>
        </div>
      ) : (
        <div className='p-6'>
          {/* --- NOMBRE Y DESCRIPCIÓN DEL PROYECTO SIEMPRE ARRIBA --- */}
          <div className='mb-8'>
            <h1 className='text-3xl font-extrabold text-blue-900'>
              {projectName || 'Proyecto sin nombre'}
            </h1>
            <p className='text-gray-600 text-base mt-2'>
              {projectDescription || (
                <span className='text-gray-400 italic'>
                  Sin descripción disponible
                </span>
              )}
            </p>
          </div>
          {/* --- FIN BLOQUE NOMBRE/DESCRIPCIÓN --- */}
          <Tabs projectId={projectId} />
          <div className='flex flex-col md:flex-row gap-6'>
            {/* Main content (80% ancho en desktop, 100% en móvil) */}
            <div className='w-full md:w-4/5'>
              <div className='flex justify-between items-center mb-6'>
                <div className='flex items-center gap-4'>
                  <span className='text-gray-500 text-base'>
                    {activeTab === 'gantt'
                      ? 'Gantt del Proyecto'
                      : activeTab === 'calendario'
                      ? 'Calendario'
                      : activeTab === 'colaboradores'
                      ? 'Colaboradores'
                      : 'Tablero Kanban'}
                  </span>
                  <button
                    onClick={handleDeleteProject}
                    className='bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors'>
                    Eliminar proyecto
                  </button>
                </div>
              </div>

              {activeTab === 'tablero' ? (
                <>
                  {tasks === undefined || tasks.length === 0 ? (
                    <EmptyProjectView />
                  ) : (
                    <KanbanBoard
                      tasks={tasks.map((task) => ({
                        id: task.id,
                        titulo: task.titulo || 'Sin título',
                        descripcion: task.descripcion ?? '',
                        estado: task.estado,
                        actividad_id: task.actividad_id,
                        asignado_a: task.asignado_a ?? null,
                        creado_por: task.creado_por ?? null,
                        fecha_inicio: task.fecha_inicio ?? null,
                        fecha_limite: task.fecha_limite ?? null,
                        fecha_fin: task.fecha_fin ?? null,
                        creado_en: task.creado_en ?? null,
                        actualizado_en: task.actualizado_en ?? null,
                        cantidad_completada: task.cantidad_completada ?? null,
                        unidad_id: task.unidad_id ?? null,
                        area: task.area ?? null,
                      }))}
                    />
                  )}
                  {/* Panel de avance y rendimiento de actividad (ejemplo para la primera actividad) */}
                  <div className='mt-8'>
                    {activities.length > 0 && (
                      <ActivityProgressPanel activityId={activities[0].id} />
                    )}
                  </div>
                </>
              ) : activeTab === 'calendario' ? (
                <div className='w-full p-0 md:p-2'>
                  <TaskCalendar
                    projectId={projectId}
                    onTaskCreated={triggerReload}
                  />
                </div>
              ) : activeTab === 'gantt' ? (
                <div className='w-full p-0 md:p-2'>
                  {!tasks || tasks.length === 0 ? (
                    <p className='text-center text-gray-500 py-10'>
                      No hay tareas con fechas válidas para mostrar en el Gantt.
                    </p>
                  ) : (
                    <CustomGantt
                      originalTasks={
                        Array.isArray(tasks)
                          ? tasks.map((t) => ({
                              id: t.id,
                              title: t.titulo || 'Sin título',
                              descripcion: t.descripcion ?? '',
                              status:
                                t.estado === 'pendiente'
                                  ? 'Pendiente'
                                  : t.estado === 'en_progreso'
                                  ? 'En Progreso'
                                  : t.estado === 'completado'
                                  ? 'Listo'
                                  : 'Pendiente',
                              start_date: t.fecha_inicio ?? '',
                              due_date: t.fecha_limite ?? '',
                              asignado_a: t.asignado_a ?? null,
                              area: t.area ?? null,
                              actividad_id: t.actividad_id,
                              creado_por: t.creado_por ?? null,
                              fecha_inicio: t.fecha_inicio ?? null,
                              fecha_limite: t.fecha_limite ?? null,
                              fecha_fin: t.fecha_fin ?? null,
                              creado_en: t.creado_en ?? null,
                              actualizado_en: t.actualizado_en ?? null,
                              cantidad_completada:
                                t.cantidad_completada ?? null,
                              unidad_id: t.unidad_id ?? null,
                            }))
                          : []
                      }
                      projectId={projectId}
                    />
                  )}
                </div>
              ) : activeTab === 'colaboradores' ? (
                <div className='w-full p-0 md:p-2'>
                  {/* Panel de gestión de recursos (colaboradores) */}
                  {projectId && <ResourceManagement projectId={projectId} />}
                </div>
              ) : (
                <div className='text-center text-gray-500 py-10'>
                  Selecciona una vista válida
                </div>
              )}
            </div>

            {/* Sidebar (20% ancho en desktop, 100% en móvil, margen inferior en móvil) */}
            <div className='hidden md:flex md:w-1/5 mb-6 md:mb-0 flex-col self-start'>
              <SidebarEstadoProyecto
                tasks={(tasks ?? []).map((task) => ({
                  id: task.id,
                  title: task.titulo || 'Sin título',
                  descripcion: task.descripcion ?? '',
                  status:
                    task.estado === 'pendiente'
                      ? 'Pendiente'
                      : task.estado === 'en_progreso'
                      ? 'En Progreso'
                      : task.estado === 'completado'
                      ? 'Listo'
                      : 'Pendiente',
                  start_date: task.fecha_inicio ?? '',
                  due_date: task.fecha_limite ?? '',
                  asignado_a: task.asignado_a ?? null,
                  area: task.area ?? null,
                  actividad_id: task.actividad_id,
                  creado_por: task.creado_por ?? null,
                  fecha_inicio: task.fecha_inicio ?? null,
                  fecha_limite: task.fecha_limite ?? null,
                  fecha_fin: task.fecha_fin ?? null,
                  creado_en: task.creado_en ?? null,
                  actualizado_en: task.actualizado_en ?? null,
                  cantidad_completada: task.cantidad_completada ?? null,
                  unidad_id: task.unidad_id ?? null,
                }))}
                projectName={projectName}
              />
            </div>
          </div>
        </div>
      )}
      {/* Eliminado TaskModal y handleAddTask: solo KanbanBoard debe gestionar la creación de tareas */}
    </ErrorBoundary>
  );
}

'use client';
import { useParams } from 'next/navigation';
import { Tabs, Row, Col } from 'antd';
import { useState, useEffect } from 'react';
import ResourceManagement from '@/components/resource/ResourceManagement';
import WorkloadView from '@/components/resource/WorkloadView';
import ResourceAssignment from '@/components/resource/ResourceAssignment';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useTasksSWR } from '@/lib/supabase/tasks';
import supabase from '@/lib/supabase/client';

/**
 * Página de gestión de recursos del proyecto
 * Muestra diferentes vistas relacionadas con la asignación y gestión de recursos
 */
export default function ResourcesPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('1');

  // Resetear la tarea seleccionada al cambiar de pestaña
  useEffect(() => {
    setSelectedTaskId(null);
  }, [activeTab]);

  return (
    <ErrorBoundary>
      <div className='p-6'>
        <h1 className='text-2xl font-bold mb-6'>Gestión de Recursos</h1>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: '1',
              label: 'Resumen de Recursos',
              children: (
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <ResourceManagement projectId={projectId} />
                  </Col>
                  <Col span={24}>
                    <WorkloadView projectId={projectId} />
                  </Col>
                </Row>
              ),
            },
            {
              key: '2',
              label: 'Asignación de Recursos',
              children: (
                <div className='bg-white p-6 rounded-lg shadow'>
                  <h2 className='text-xl font-bold mb-4'>
                    Asignar Recursos a Tareas
                  </h2>

                  {selectedTaskId ? (
                    <div>
                      <div className='mb-4 flex items-center justify-between'>
                        <h3 className='text-lg font-semibold'>
                          Asignación para tarea: {selectedTaskId}
                        </h3>
                        <button
                          onClick={() => setSelectedTaskId(null)}
                          className='px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm'>
                          Volver a la lista
                        </button>
                      </div>
                      <ResourceAssignment taskId={selectedTaskId} />
                    </div>
                  ) : (
                    <TaskSelector
                      projectId={projectId}
                      onSelectTask={setSelectedTaskId}
                    />
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>
    </ErrorBoundary>
  );
}

// Componente para seleccionar una tarea

function TaskSelector({
  projectId,
  onSelectTask,
}: {
  projectId: string;
  onSelectTask: (taskId: string) => void;
}) {
  const { data: tasks, isLoading: loading, error } = useTasksSWR(projectId);

  if (loading) {
    return <div>Cargando tareas...</div>;
  }

  if (error) {
    return (
      <div className='bg-red-50 border border-red-200 text-red-800 rounded-md p-4 mb-4'>
        <p className='font-medium'>Error al cargar las tareas</p>
        <p className='text-sm'>{error instanceof Error ? error.message : String(error)}</p>
        <button
          onClick={() => window.location.reload()}
          className='mt-2 px-3 py-1 bg-red-100 hover:bg-red-200 rounded text-sm'>
          Reintentar
        </button>
      </div>
    );
  }

  if (!tasks || !tasks.length) {
    return <div>No hay tareas disponibles para asignar recursos.</div>;
  }

  return (
    <div>
      <p className='mb-4'>Selecciona una tarea para asignar recursos:</p>
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {tasks.map((task) => (
          <div
            key={task.id}
            className='border rounded-lg p-4 cursor-pointer hover:bg-blue-50 transition-colors'
            onClick={() => onSelectTask(task.id)}>
            <h4 className='font-medium'>{task.title}</h4>
            <div className='mt-2'>
              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  task.status === 'Listo'
                    ? 'bg-green-100 text-green-800'
                    : task.status === 'En Progreso'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                {task.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

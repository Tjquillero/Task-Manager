'use client';
import { useState } from 'react';
import GanttWrapper from '@/components/gantt/GanttWrapper';
import toast, { Toaster } from 'react-hot-toast';

export default function GanttPage({ 
  params 
}: { 
  params: Promise<{ projectId: string }> 
}) {
  const [projectId, setProjectId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  // Manejar la promesa de params
  useState(() => {
    params.then(({ projectId }) => {
      setProjectId(projectId);
      setIsLoading(false);
    });
  });

  const handleTaskSelect = (taskId: string) => {
    console.log('Tarea seleccionada en Gantt:', taskId);
    toast.success(`Tarea ${taskId} seleccionada para edición`);
    // Aquí podrías abrir un modal de edición o navegar a otra página
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center h-64 animate-pulse">
          <div className="h-8 w-1/3 bg-gray-200 rounded mb-4" />
          <div className="h-6 w-1/2 bg-gray-100 rounded mb-2" />
          <div className="h-6 w-1/2 bg-gray-100 rounded mb-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Planificación del Proyecto</h1>
        <p className="text-gray-600">Gestiona la línea de tiempo y dependencias de las tareas</p>
      </div>

      {/* Gantt Wrapper */}
      <GanttWrapper 
        projectId={projectId} 
        onTaskSelect={handleTaskSelect}
      />
    </div>
  );
} 
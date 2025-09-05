'use client';
import { useEffect, useState, useCallback } from 'react';
import {
  useTasksSWR,
  updateTaskDates,
  updateTaskProgress,
  updateTaskStatus,
  createTask,
  updateTask,
  deleteTask,
  fetchDependencies,
} from '@/lib/supabase/tasks';
import type { SupabaseTask, NewTaskPayload } from '@/lib/supabase/tasks';

export type Task = {
  id: string;
  titulo: string;
  descripcion?: string | null;
  estado: 'pendiente' | 'en_progreso' | 'completado';
  asignado_a?: string | null;
  creado_por?: string;
  actividad_id?: string | null;
  fecha_inicio?: string | null;
  fecha_limite?: string | null;
  fecha_fin?: string | null;
  cantidad_completada?: number | null;
  unidad_id?: string | null;
  area?: number | null;
  creado_en?: string;
  actualizado_en?: string;
  title?: string;
  dependencies?: string[];
};

export default function useTasks(actividadId: string) {
  const {
    data: swrTasks,
    isLoading: loading,
    error,
  } = useTasksSWR(actividadId);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dependencies, setDependencies] = useState<
    { task_id: string; depends_on_id: string }[]
  >([]);

  // Cargar dependencias solo cuando hay tareas
  useEffect(() => {
    if (actividadId && swrTasks) {
      fetchDependencies(actividadId)
        .then((deps) => setDependencies(deps))
        .catch((err) => {
          console.error('Error loading dependencies:', err);
          setDependencies([]);
        });
    }
  }, [actividadId, swrTasks]);

  // Formatear tareas con dependencias
  useEffect(() => {
    if (swrTasks) {
      const typedTasks: SupabaseTask[] = swrTasks as SupabaseTask[];
      const formattedTasks: Task[] = typedTasks
        .filter((task) => task.fecha_inicio && (task.fecha_limite ?? null))
        .map((task) => ({
          id: task.id,
          titulo: task.titulo,
          descripcion: task.descripcion ?? '',
          estado: task.estado,
          asignado_a: task.asignado_a ?? null,
          creado_por: task.creado_por ?? '',
          actividad_id: task.actividad_id ?? null,
          fecha_inicio: task.fecha_inicio ?? '',
          fecha_limite: task.fecha_limite ?? '',
          fecha_fin: task.fecha_fin ?? '',
          cantidad_completada: task.cantidad_completada ?? null,
          unidad_id: task.unidad_id ?? null,
          area: task.area ?? null,
          creado_en: task.creado_en ?? '',
          actualizado_en: task.actualizado_en ?? '',
          title: task.titulo,
          dependencies: dependencies
            .filter((d) => d.task_id === task.id)
            .map((d) => d.depends_on_id),
        }));
      setTasks(formattedTasks);
    } else {
      setTasks([]);
    }
  }, [swrTasks, dependencies]);

  // Las funciones de cambio pueden seguir llamando a los métodos de actualización, pero para refrescar tareas basta con revalidar SWR si es necesario
  const handleDateChange = useCallback(async (task: Task) => {
    await updateTaskDates(
      task.id,
      new Date(task.fecha_inicio!),
      new Date(task.fecha_limite!)
    );
    // SWR revalidará automáticamente si se usa mutate
  }, []);

  const handleProgressChange = useCallback(
    async (taskId: string, progress: number) => {
      await updateTaskProgress(taskId, progress);
    },
    []
  );

  const handleStatusChange = useCallback(
    async (
      taskId: string,
      status: 'pendiente' | 'en_progreso' | 'completado'
    ) => {
      await updateTaskStatus(taskId, status);
    },
    []
  );

  const handleCreateTask = useCallback(
    async (taskData: NewTaskPayload) => {
      await createTask({
        ...taskData,
        proyecto_id: actividadId,
      });
    },
    [actividadId]
  );

  const handleUpdateTask = useCallback(
    async (taskId: string, taskData: Partial<SupabaseTask>) => {
      await updateTask(taskId, taskData);
    },
    []
  );

  const handleDeleteTask = useCallback(async (taskId: string) => {
    await deleteTask(taskId);
  }, []);

  return {
    tasks,
    loading,
    error: error
      ? error instanceof Error
        ? error.message
        : String(error)
      : null,
    handleDateChange,
    handleProgressChange,
    handleStatusChange,
    handleCreateTask,
    handleUpdateTask,
    handleDeleteTask,
    refreshTasks: () => {}, // SWR se encarga de la revalidación
  };

  // ...existing code...
}

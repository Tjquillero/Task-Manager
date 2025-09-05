import supabase from './client';
import { getSupabaseErrorMessage } from './errorHandler';
import useSWR from 'swr';

export interface Task {
  id: string;
  proyecto_id?: string | null;
  actividad_id?: string | null;
  titulo: string;
  descripcion?: string | null;
  estado: 'pendiente' | 'en_progreso' | 'completado';
  asignado_a?: string | null;
  creado_por?: string;
  fecha_inicio?: string | null;
  fecha_limite?: string | null;
  fecha_fin?: string | null;
  cantidad_completada?: number | null;
  unidad_id?: string | null;
  area?: number | null;
  creado_en?: string;
  actualizado_en?: string;
}
export type SupabaseTask = {
  id: string;
  proyecto_id: string;
  actividad_id: string | null;
  titulo: string;
  descripcion: string | null;
  estado: 'pendiente' | 'en_progreso' | 'completado';
  asignado_a: string | null;
  creado_por: string;
  fecha_inicio: string | null;
  fecha_limite: string | null;
  fecha_fin: string | null;
  cantidad_completada: number | null;
  unidad_id: string | null;
  area: number | null;
  creado_en: string;
  actualizado_en: string;
};

export type NewTaskPayload = {
  proyecto_id: string;
  actividad_id?: string | null;
  titulo: string;
  descripcion?: string | null;
  estado?: 'pendiente' | 'en_progreso' | 'completado';
  asignado_a?: string | null;
  creado_por?: string;
  fecha_inicio?: string | null;
  fecha_limite?: string | null;
  fecha_fin?: string | null;
  cantidad_completada?: number | null;
  unidad_id?: string | null;
  area?: number | null;
};

// Hook SWR para obtener tareas con cache y revalidación automática
export function useTasksSWR(projectId: string) {
  return useSWR(
    projectId ? ['tareas', projectId] : null,
    async ([, pid]: [string, string]) => {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) {
        throw new Error('No se pudo autenticar al usuario.');
      }
      const { data, error } = await supabase
        .from('tareas')
        .select(
          'id, proyecto_id, actividad_id, titulo, descripcion, estado, asignado_a, creado_por, fecha_inicio, fecha_limite, fecha_fin, cantidad_completada, unidad_id, area, creado_en, actualizado_en'
        )
        .eq('proyecto_id', pid)
        .order('fecha_inicio', { ascending: true });
      if (error) {
        throw new Error(
          getSupabaseErrorMessage(error, 'No se pudieron obtener las tareas.')
        );
      }
      if (!data) return [];
      return data
        .map((task) => ({
          ...task,
        }))
        .filter(
          (task) =>
            task &&
            typeof task.id === 'string' &&
            typeof task.titulo === 'string' &&
            ['pendiente', 'en_progreso', 'completado'].includes(task.estado)
        );
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 10000,
    }
  );
}

// Función para actualizar fechas de tareas (sugerencia 1)
export const updateTaskDates = async (
  taskId: string,
  start: Date,
  end: Date
) => {
  const { error } = await supabase
    .from('tareas')
    .update({
      fecha_inicio: start.toISOString(),
      fecha_limite: end.toISOString(),
    })
    .eq('id', taskId);

  if (error) {
    console.error('Error al actualizar las fechas de la tarea:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudieron actualizar las fechas.')
    );
  }
};

// Función para actualizar el progreso de una tarea
export const updateTaskProgress = async (taskId: string, progress: number) => {
  const { error } = await supabase
    .from('tareas')
    .update({ cantidad_completada: progress })
    .eq('id', taskId);

  if (error) {
    console.error('Error al actualizar el progreso de la tarea:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudo actualizar el progreso.')
    );
  }
};

// Función para actualizar el estado de una tarea
export const updateTaskStatus = async (
  taskId: string,
  status: 'pendiente' | 'en_progreso' | 'completado'
) => {
  const { error } = await supabase
    .from('tareas')
    .update({ estado: status })
    .eq('id', taskId);

  if (error) {
    console.error('Error al actualizar el estado de la tarea:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudo actualizar el estado.')
    );
  }
};

// Función para eliminar una tarea
export const deleteTask = async (taskId: string) => {
  const { error } = await supabase.from('tareas').delete().eq('id', taskId);

  if (error) {
    console.error('Error al eliminar la tarea:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudo eliminar la tarea.')
    );
  }
};

// Función para crear una nueva tarea
export const createTask = async (taskData: NewTaskPayload) => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error(
      'Usuario no autenticado. Inicie sesión para crear una tarea.'
    );
  }

  const { data, error } = await supabase
    .from('tareas')
    .insert([
      {
        ...taskData,
        estado: 'pendiente',
        creado_por: user.id,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Error al crear la tarea:', error);
    throw new Error(
      getSupabaseErrorMessage(
        error,
        'Ocurrió un error inesperado al crear la tarea.'
      )
    );
  }
  return data;
};

// Función para actualizar una tarea completa
export const updateTask = async (
  taskId: string,
  taskData: Partial<SupabaseTask>
) => {
  const { data, error } = await supabase
    .from('tareas')
    .update(taskData)
    .eq('id', taskId)
    .select()
    .single();

  if (error) {
    console.error('Error al actualizar la tarea:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudo actualizar la tarea.')
    );
  }
  return data;
};

// Añadir dependencia entre tareas
export const addDependency = async (taskId: string, dependsOnId: string) => {
  // Verificar que ambas tareas existan
  const { data: tasksData, error: tasksError } = await supabase
    .from('tareas')
    .select('id, proyecto_id')
    .in('id', [taskId, dependsOnId]);

  if (tasksError) {
    console.error('Error al verificar las tareas:', tasksError);
    throw new Error(
      getSupabaseErrorMessage(tasksError, 'Error al verificar las tareas')
    );
  }

  if (!tasksData || tasksData.length !== 2) {
    throw new Error('Una o ambas tareas no existen');
  }

  // Verificar que ambas tareas pertenezcan al mismo proyecto
  const proyectoIds = [...new Set(tasksData.map((t) => t.proyecto_id))];
  if (proyectoIds.length !== 1) {
    throw new Error('Las tareas deben pertenecer al mismo proyecto');
  }

  // Verificar que no exista ya esta dependencia
  const { data: existingDependency, error: checkError } = await supabase
    .from('task_dependencies')
    .select('id')
    .eq('task_id', taskId)
    .eq('depends_on_id', dependsOnId)
    .single();

  if (checkError && checkError.code !== 'PGRST116') {
    console.error('Error al verificar dependencia existente:', checkError);
    throw new Error(
      getSupabaseErrorMessage(
        checkError,
        'Error al verificar dependencia existente'
      )
    );
  }

  if (existingDependency) {
    throw new Error('Esta dependencia ya existe');
  }

  // Verificar que no se cree una dependencia circular
  const { data: circularCheck, error: circularError } = await supabase
    .from('task_dependencies')
    .select('id')
    .eq('task_id', dependsOnId)
    .eq('depends_on_id', taskId)
    .single();

  if (circularError && circularError.code !== 'PGRST116') {
    console.error('Error al verificar dependencia circular:', circularError);
    throw new Error(
      getSupabaseErrorMessage(
        circularError,
        'Error al verificar dependencia circular'
      )
    );
  }

  if (circularCheck) {
    throw new Error('No se puede crear una dependencia circular');
  }

  // Insertar la nueva dependencia
  const { error } = await supabase.from('task_dependencies').insert({
    task_id: taskId,
    depends_on_id: dependsOnId,
  });

  if (error) {
    console.error('Error al añadir dependencia:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'Error al añadir la dependencia')
    );
  }
};

// Obtener dependencias de tareas por proyecto
export const fetchDependencies = async (proyectoId: string) => {
  const { data, error } = await supabase
    .from('task_dependencies')
    .select(
      `
        task_id,
        depends_on_id,
  task:tareas!task_id(titulo, proyecto_id),
  depends_on:tareas!depends_on_id(titulo, proyecto_id)
      `
    )
    .eq('task.proyecto_id', proyectoId);

  if (error) {
    console.error('Error al obtener las dependencias:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudieron obtener las dependencias.')
    );
  }

  return data || [];
};

// Obtener dependencias enriquecidas con detalles de las tareas
export const loadTaskDependencies = async (proyectoId: string) => {
  // Obtener todas las dependencias donde al menos una de las tareas pertenece al proyecto
  const { data: dependencies, error: depsError } = await supabase
    .from('task_dependencies')
    .select('task_id, depends_on_id');

  if (depsError) {
    console.error('Error al cargar las dependencias de tareas:', depsError);
    throw new Error(
      getSupabaseErrorMessage(
        depsError,
        'No se pudieron cargar las dependencias.'
      )
    );
  }

  if (!dependencies || dependencies.length === 0) {
    return [];
  }

  // Obtener los IDs únicos de tareas involucradas en dependencias
  const taskIds: string[] = Array.from(
    new Set(
      dependencies
        .map((dep: { task_id: string; depends_on_id: string }) => [
          dep.task_id,
          dep.depends_on_id,
        ])
        .flat()
    )
  );

  // Obtener detalles de las tareas
  const { data: tasksData, error: tasksError } = await supabase
    .from('tareas')
    .select('id, titulo, fecha_inicio, fecha_limite, estado, proyecto_id')
    .in('id', taskIds)
    .eq('proyecto_id', proyectoId);

  if (tasksError) {
    console.error('Error al cargar tareas para dependencias:', tasksError);
    throw new Error(
      getSupabaseErrorMessage(
        tasksError,
        'No se pudieron cargar las tareas para las dependencias.'
      )
    );
  }

  // Crear un mapa de tareas para acceso rápido
  const taskMap = new Map((tasksData ?? []).map((t) => [t.id, t]));

  // Filtrar dependencias donde ambas tareas pertenecen al proyecto
  const projectDependencies = (dependencies ?? []).filter(
    (dep: { task_id: string; depends_on_id: string }) =>
      taskMap.has(dep.task_id) && taskMap.has(dep.depends_on_id)
  );

  // Combinar dependencias con detalles de tareas
  return projectDependencies.map(
    (dep: { task_id: string; depends_on_id: string }) => ({
      task_id: dep.task_id,
      depends_on_id: dep.depends_on_id,
      from_task: taskMap.get(dep.task_id),
      to_task: taskMap.get(dep.depends_on_id),
    })
  );
};

// Eliminar dependencia
export const removeDependency = async (taskId: string, dependsOnId: string) => {
  const { error } = await supabase
    .from('task_dependencies')
    .delete()
    .eq('task_id', taskId)
    .eq('depends_on_id', dependsOnId);

  if (error) {
    console.error('Error al eliminar la dependencia:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudo eliminar la dependencia.')
    );
  }
};

// Obtener dependencias de una tarea específica
export const getTaskDependencies = async (taskId: string) => {
  // Primero obtener las dependencias
  const { data: dependencies, error: depsError } = await supabase
    .from('task_dependencies')
    .select('depends_on_id')
    .eq('task_id', taskId);

  if (depsError) {
    console.error('Error al obtener las dependencias de la tarea:', depsError);
    throw new Error(
      getSupabaseErrorMessage(
        depsError,
        'No se pudieron obtener las dependencias.'
      )
    );
  }

  if (!dependencies || dependencies.length === 0) {
    return [];
  }

  // Obtener los IDs de las tareas de las cuales depende
  const dependsOnIds = dependencies.map((d) => d.depends_on_id);

  // Obtener los detalles de esas tareas
  const { data: tareas, error: tareasError } = await supabase
    .from('tareas')
    .select('id, titulo, fecha_inicio, fecha_limite, estado')
    .in('id', dependsOnIds);

  if (tareasError) {
    console.error(
      'Error al obtener detalles de tareas para dependencias:',
      tareasError
    );
    throw new Error(
      getSupabaseErrorMessage(
        tareasError,
        'No se pudieron obtener los detalles de las tareas.'
      )
    );
  }

  // Combinar dependencias con detalles de tareas
  return dependencies.map((dep) => ({
    depends_on_id: dep.depends_on_id,
    depends_on: tareas?.find((t) => t.id === dep.depends_on_id)
      ? [tareas.find((t) => t.id === dep.depends_on_id)]
      : [], // Mantener como array para compatibilidad
  }));
};

// Obtener tareas que dependen de una tarea específica
export const getDependentTasks = async (taskId: string) => {
  const { data, error } = await supabase
    .from('task_dependencies')
    .select(
      `
        task_id,
        task:tareas!task_id(id, titulo, fecha_inicio, fecha_limite, estado)
      `
    )
    .eq('depends_on_id', taskId);

  if (error) {
    console.error('Error al obtener las tareas dependientes:', error);
    throw new Error(
      getSupabaseErrorMessage(
        error,
        'No se pudieron obtener las tareas dependientes.'
      )
    );
  }
  return data || [];
};

/**
 * Tipos centralizados para tareas y entidades relacionadas
 * Esto ayuda a mantener la consistencia en toda la aplicación
 */

// Estado de tarea válido
export type TaskStatus = 'Pendiente' | 'En Progreso' | 'Listo';

// Grupos de tareas
export type TaskGroup =
  | 'Zona Verde'
  | 'Zona Dura'
  | 'Zona Playa'
  | 'Obra Civil'
  | 'Otros'
  | 'Sin grupo';

// Tipo base para tareas (ajustado al nuevo esquema)
export interface BaseTask {
  id: string;
  titulo: string;
  descripcion?: string | null;
  estado: TaskStatus;
  actividad_id: string;
  asignado_a?: string | null;
  creado_por?: string | null;
  fecha_inicio?: string | null;
  fecha_limite?: string | null;
  fecha_fin?: string | null;
  creado_en?: string | null;
  actualizado_en?: string | null;
}

// Tarea con fechas (para Gantt, Calendario, etc.)

// Tipo para tareas en formato Gantt
export interface GanttTask {
  id: string;
  titulo: string;
  descripcion?: string | null;
  estado?: TaskStatus;
  fecha_inicio?: string | null;
  fecha_limite?: string | null;
  fecha_fin?: string | null;
  actividad_id: string;
}

// Tipo para dependencias entre tareas
export interface TaskDependency {
  id?: string;
  tarea_id: string;
  depende_de_id: string;
}

// Tipo para asignaciones de recursos a actividades
export interface AsignacionRecursoActividad {
  id: string;
  actividad_id: string;
  tipo_recurso: 'humano' | 'material';
  recurso_humano_id?: string;
  recurso_material_id?: string;
  cantidad_sugerida: number;
  notas?: string;
  creado_en?: string;
}

// Tipo para asignaciones en el componente WorkloadView
export interface Assignment {
  task_id: string;
  user: {
    id: string;
    email: string;
    full_name?: string;
    avatar_url?: string;
  };
}

// Tipo para usuario
export interface User {
  id: string;
  nombre_completo: string;
  cargo?: string;
  especialidad?: string;
  avatar_url?: string;
  creado_en?: string;
}

// Tipo para evento de calendario
export interface CalendarEvent {
  id: string;
  titulo: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  estado?: TaskStatus;
  descripcion?: string | null;
}
// Tipo para recursos humanos
export interface RecursoHumano {
  id: string;
  nombre_completo: string;
  cargo?: string;
  especialidad?: string;
  avatar_url?: string;
  creado_en?: string;
}

// Tipo para recursos materiales
export interface RecursoMaterial {
  id: string;
  nombre: string;
  descripcion?: string;
  unidad_id?: string;
  creado_en?: string;
}

// Tipo para progreso personal
export interface ProgresoPersonal {
  id: string;
  registro_progreso_id: string;
  recurso_humano_id: string;
  cantidad_personas: number;
  horas_trabajadas?: number;
}

// Tipo para progreso materiales
export interface ProgresoMateriales {
  id: string;
  registro_progreso_id: string;
  recurso_material_id: string;
  cantidad_utilizada: number;
}

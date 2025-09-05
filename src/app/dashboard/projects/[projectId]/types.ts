export interface Task {
  id: string;
  title: string;
  project_id: string;
  status: 'Pendiente' | 'En Progreso' | 'Listo';
  start_date: string | null;
  due_date: string | null;
}

'use client';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import { Task, TaskStatus } from '@/types/task';

// Extiende Task para incluir start_date, due_date, fecha_limite y fecha_inicio si no existen
type KanbanTask = Task & {
  start_date?: string;
  due_date?: string;
  fecha_limite?: string;
  fecha_inicio?: string;
};
import { deleteTask, updateTaskStatus, createTask } from '@/lib/supabase/tasks';
import KanbanFilters from './KanbanFilters';
import KanbanColumn from './KanbanColumn';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import TaskModal from './TaskModal';

// Estados de las tareas que se mostrarán en el tablero Kanban
const KANBAN_STATUSES: TaskStatus[] = ['Pendiente', 'En Progreso', 'Listo'];

interface KanbanBoardProps {
  tasks: Task[];
}

export default function KanbanBoard({ tasks }: KanbanBoardProps) {
  // Estado para modal de creación
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Hook para manejo de errores
  const { error, executeWithErrorHandling } = useErrorHandler();
  // Estado para el resaltado visual de una tarea tras moverla
  const [highlighted, setHighlighted] = useState<string | null>(null);
  // Estado para la tarea que se edita (si alguna)
  // const [editingTask, setEditingTask] = useState<Task | null>(null); // null para crear, Task para editar
  // const [theme] = useState<'light' | 'dark'>(
  //   typeof window !== 'undefined' && localStorage.getItem('theme') === 'dark'
  //     ? 'dark'
  //     : 'light'
  // );
  // const { triggerReload } = useTaskSync(); // Eliminado porque no existe
  const triggerReload = useCallback(() => window.location.reload(), []);
  const params = useParams();
  const projectId = params.projectId as string;

  // Estado local para tareas (optimistic update)
  const [localTasks, setLocalTasks] = useState<Task[]>(tasks);
  useEffect(() => {
    // Filtramos las tareas para asegurarnos de que solo tenemos las que pertenecen al Kanban
    const kanbanTasks = tasks.filter((task) =>
      KANBAN_STATUSES.includes(task.status)
    );
    setLocalTasks(kanbanTasks);
  }, [tasks]);

  const [filterStatus, setFilterStatus] = useState<'all' | TaskStatus>('all');
  const [filterDate, setFilterDate] = useState('');
  const [filterCollaborator, setFilterCollaborator] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtros y búsqueda con persistencia en localStorage
  useEffect(() => {
    // Cargar filtros guardados
    const saved =
      typeof window !== 'undefined'
        ? localStorage.getItem('kanbanFilters')
        : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSearchTerm(parsed.search || '');
        setFilterStatus(parsed.status || 'all');
        setFilterDate(parsed.date || '');
      } catch (e) {
        // Si los datos están corruptos, se loguea el error y se limpian.
        console.error(
          'Error al parsear los filtros del Kanban desde localStorage:',
          e
        );
        localStorage.removeItem('kanbanFilters');
      }
    }
  }, [setSearchTerm, setFilterStatus, setFilterDate]);
  useEffect(() => {
    // Guardar filtros
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        'kanbanFilters',
        JSON.stringify({
          search: searchTerm,
          status: filterStatus,
          date: filterDate,
        })
      );
    }
  }, [searchTerm, filterStatus, filterDate]);

  // Memoizamos las columnas para evitar recreaciones
  const columns = useMemo(
    () => [
      { key: 'pendiente', label: 'Por hacer' },
      { key: 'en_progreso', label: 'En progreso' },
      { key: 'completado', label: 'Completado' },
    ],
    []
  );

  // Paleta monday.com para columnas (memoizada)
  const columnColors = useMemo<Record<string, string>>(
    () => ({
      pendiente: '#579bfc',
      en_progreso: '#a25ddc',
      completado: '#00c875',
    }),
    []
  );

  const getTaskDate = useCallback((task: KanbanTask): string => {
    const dateStr = task.fecha_limite || task.fecha_inicio;
    return dateStr ? new Date(dateStr).toISOString().slice(0, 10) : '';
  }, []);
  const filteredTasks = useMemo(() => {
    return localTasks.filter((task) => {
      // Filtro por término de búsqueda
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        if (!task.title.toLowerCase().includes(term)) return false;
      }
      // Filtro por estado
      if (filterStatus !== 'all' && task.status !== filterStatus) {
        return false;
      }
      // Filtro por fecha
      if (filterDate) {
        const taskDate = getTaskDate(task as KanbanTask);
        if (taskDate !== filterDate) return false;
      }
      // Filtro por colaborador
      if (filterCollaborator) {
        if (
          !task.asignado_a // Changed from assigned_to
            ?.toLowerCase()
            .includes(filterCollaborator.toLowerCase())
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    localTasks,
    searchTerm,
    filterStatus,
    filterDate,
    filterCollaborator,
    getTaskDate,
  ]);

  const handleDelete = useCallback(
    async (taskId: string) => {
      // SUGERENCIA: Para una mejor experiencia de usuario, considera reemplazar `confirm`
      // por un modal de confirmación de tu librería de componentes (ej. Ant Design).
      if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
        return;
      }

      await executeWithErrorHandling(
        async () => {
          await deleteTask(taskId);
          triggerReload();
          return true;
        },
        'Error al eliminar la tarea',
        'Tarea eliminada correctamente'
      );
    },
    [executeWithErrorHandling, triggerReload]
  );

  // --- Lógica de modales refactorizada ---

  // Abre el modal para editar una tarea existente
  // Eliminado porque no se utiliza
  // const handleOpenEditModal = useCallback((task: Task) => {
  //   setEditingTask(task);
  // }, []);
  const handleOpenEditModal = useCallback(() => {
    // No hace nada porque editingTask está eliminado
  }, []);

  // Abrir modal de creación
  const handleOpenCreateModal = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  // Crear tarea en Supabase
  const handleCreateTask = useCallback(
    async (data: {
      title: string;
      description: string | null;
      start_date: string;
      due_date: string;
      status: TaskStatus;
      asignado_a: string | null; // Changed from assigned_to
      grupo?: string | null;
      area?: number | null;
    }) => {
      await executeWithErrorHandling(
        async () => {
          await createTask({
            title: data.title,
            description: data.description,
            status: data.status,
            asignado_a: data.asignado_a, // Changed from assigned_to
            start_date: data.start_date,
            due_date: data.due_date,
            project_id: projectId,
            grupo: data.grupo ?? null,
            area: data.area ?? null,
          });
          triggerReload();
          return true;
        },
        'Error al crear la tarea',
        'Tarea creada con éxito'
      );
    },
    [executeWithErrorHandling, projectId, triggerReload]
  );

  // Abre el modal para crear una nueva tarea
  // (Eliminado porque no se utiliza)

  // Cierra el modal y resetea el estado de edición
  // (Eliminado porque no se utiliza)
  // Unifica la lógica de creación y edición de tareas.
  // Asume que TaskModal llama a onSubmit con un único objeto de datos.
  // const handleTaskSubmit = useCallback(
  //   async (data: {
  //     title: string;
  //     description: string | null;
  //     start_date: string;
  //     due_date: string;
  //     asignado_a: string | null;
  //     grupo: string;
  //   }) => {
  //     // Validación robusta de campos obligatorios
  //     const title = data.title?.trim() || '';
  //     const start_date = data.start_date?.trim() || '';
  //     const due_date = data.due_date?.trim() || '';
  //     const grupoValue = data.grupo?.trim() || '';
  //     const descriptionValue = data.description?.trim() || null;
  //     const asignado_a = data.asignado_a?.trim() || null;

  //     if (!title || !start_date || !due_date || !grupoValue) {
  //       toast.error(
  //         'Por favor, completa todos los campos obligatorios: título, fechas y grupo.'
  //       );
  //       return;
  //     }

  //     const taskData = {
  //       titulo: title,
  //       description: descriptionValue === '' ? null : descriptionValue,
  //       start_date,
  //       due_date,
  //       asignado_a: asignado_a === '' ? null : asignado_a,
  //       grupo: grupoValue,
  //     };

  //     const promise = editingTask
  //       ? updateTask(editingTask.id, taskData)
  //       : createTask({ ...taskData, project_id: projectId });

  //     await executeWithErrorHandling(
  //       async () => {
  //         const result = await promise;
  //         // Si hay error en la respuesta de Supabase, mostrarlo
  //         if (result && result.error) {
  //           toast.error(
  //             result.error.message || 'Error desconocido al crear la tarea.'
  //           );
  //           throw result.error;
  //         }
  //         handleCloseModal();
  //         triggerReload();
  //         return true;
  //       },
  //       editingTask ? 'Error al editar la tarea' : 'Error al crear la tarea',
  //       editingTask
  //         ? 'Tarea actualizada correctamente'
  //         : 'Tarea creada con éxito'
  //     );
  //   },
  //   [
  //     editingTask,
  //     executeWithErrorHandling,
  //     projectId,
  //     triggerReload,
  //     handleCloseModal,
  //   ]
  // );

  // Eliminamos la función formatDate ya que ahora está memoizada arriba

  // We'll handle the error in the return statement instead of early return
  const hasError = error !== null;

  // Memoize Kanban columns rendering to avoid conditional hook call
  const kanbanColumns = useMemo(() => {
    return columns.map((col) => {
      // Filtramos las tareas para esta columna
      const tasksInColumn = Array.isArray(filteredTasks)
        ? filteredTasks.filter((t: Task) => t.status.toLowerCase() === col.key)
        : [];
      return (
        <KanbanColumn
          key={col.key}
          columnKey={col.key}
          columnLabel={col.label}
          columnColor={columnColors[col.key]}
          tasks={tasksInColumn}
          highlighted={highlighted}
          onDelete={handleDelete}
          onEdit={handleOpenEditModal}
        />
      );
    });
  }, [
    columns,
    filteredTasks,
    columnColors,
    highlighted,
    handleDelete,
    handleOpenEditModal,
  ]);

  const handleDragEnd = useCallback(
    async (result: DropResult) => {
      const { destination, source, draggableId } = result;

      // Si no hay destino, no hacemos nada
      if (!destination) return;

      // Si la columna no cambió, no hacemos nada
      if (destination.droppableId === source.droppableId) return;

      // Buscamos la tarea movida
      const movedTask = localTasks.find((t) => t.id === draggableId);
      if (!movedTask) return;

      // Actualizamos el estado local para feedback inmediato
      setLocalTasks((prev) =>
        prev.map((t) =>
          t.id === draggableId
            ? { ...t, status: destination.droppableId as TaskStatus }
            : t
        )
      );
      setHighlighted(draggableId);

      // Actualizamos en Supabase
      await executeWithErrorHandling(
        async () => {
          await updateTaskStatus(
            draggableId,
            destination.droppableId as TaskStatus
          );
          // Opcional: recargar para sincronizar
          // triggerReload();
          return true;
        },
        'Error al mover la tarea',
        'Tarea movida correctamente'
      );

      // Limpiamos el resaltado después de un tiempo
      setTimeout(() => setHighlighted(null), 1200);
    },
    [localTasks, executeWithErrorHandling]
  );
  return (
    <ErrorBoundary>
      {hasError ? (
        <div className='p-6 bg-red-50 border border-red-200 rounded-lg shadow-sm'>
          <h2 className='text-xl font-bold text-red-700 mb-2'>
            Error en el tablero Kanban
          </h2>
          <p className='text-red-600 mb-4'>
            {error?.message ||
              'Ha ocurrido un error. Por favor, intenta recargar la página.'}
          </p>
          <button
            className='px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors'
            onClick={() => window.location.reload()}>
            Recargar página
          </button>
        </div>
      ) : (
        <section>
          <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4'>
            <div className='w-full md:w-auto flex flex-col md:flex-row md:items-center gap-2'>
              <KanbanFilters
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                filterStatus={filterStatus}
                setFilterStatus={setFilterStatus}
                filterDate={filterDate}
                setFilterDate={setFilterDate}
                filterCollaborator={filterCollaborator}
                setFilterCollaborator={setFilterCollaborator}
              />
              <button
                className='ml-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-semibold'
                onClick={handleOpenCreateModal}
                aria-label='Crear nueva tarea'>
                + Crear tarea
              </button>
            </div>
          </div>
          <DragDropContext onDragEnd={handleDragEnd}>
            <div
              className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full overflow-x-auto p-2 md:p-4 bg-[#f6f7fb] dark:bg-[#1a1a1a] rounded-xl'
              role='region'
              aria-label='Tablero Kanban'>
              {kanbanColumns}
            </div>
          </DragDropContext>
          <TaskModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            taskToEdit={null}
            onSubmit={(data) => {
              // Mapear estado a TaskStatus (capitalizado)
              const mappedData = {
                ...data,
                status: (data.status?.charAt(0).toUpperCase() +
                  data.status?.slice(1).replace('_', ' ')) as TaskStatus,
              };
              handleCreateTask(mappedData);
            }}
          />
        </section>
      )}
    </ErrorBoundary>
  );
}
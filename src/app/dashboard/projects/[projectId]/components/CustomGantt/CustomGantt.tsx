'use client'; // Necesario para componentes de cliente en Next.js App Router
import { useMemo, useState, useRef, useEffect } from 'react';
import GanttFilters from '@/components/gantt/GanttFilters';
import GanttControls from '@/components/gantt/GanttControls';
import TaskForm from '@/components/gantt/TaskForm';
import supabase from '@/lib/supabase/client';
import DependencyControls from '@/components/gantt/DependencyControls';
import ReactGantt from '@/components/gantt/ReactGantt';
import {
  addDependency,
  getTaskDependencies,
  removeDependency,
  loadTaskDependencies,
} from '@/lib/supabase/tasks';
import WorkloadView from '@/components/resource/WorkloadView';
import {
  Task,
  TaskStatus,
  TaskGroup,
  TaskDependency,
  GanttTask,
  Assignment,
} from '@/types/task';

// Tipo específico para tareas originales de Supabase
interface MyOriginalTask {
  id: string;
  title: string;
  start_date: string;
  due_date: string;
  status?: TaskStatus;
  grupo?: TaskGroup | null;
  description?: string | null;
}

interface CustomGanttProps {
  originalTasks: MyOriginalTask[];
  onTaskSelect?: (taskId: string) => void;
  projectId: string;
}

// Paleta de colores monday.com
const GROUP_COLORS: string[] = [
  '#7F3FF7', // morado
  '#00C875', // verde
  '#579BFC', // azul
  '#FFCB00', // amarillo
  '#FF158A', // rosa
  '#A25DDC', // lila
  '#FF5AC4', // fucsia
  '#FDAB3D', // naranja
  '#4ECCC6', // turquesa
  '#E2445C', // rojo
];

export default function CustomGantt({
  originalTasks = [],
  onTaskSelect,
  projectId, // Añadido projectId
}: CustomGanttProps) {
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<{
    status: 'all' | TaskStatus;
    dateRange: { from: string; to: string };
  }>({
    status: 'all',
    dateRange: { from: '', to: '' },
  });
  const [timeScale, setTimeScale] = useState<string>('week');
  const [showModal, setShowModal] = useState(false);
  const [tasks, setTasks] = useState<MyOriginalTask[]>(originalTasks);
  const [editTask, setEditTask] = useState<MyOriginalTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [dependencies, setDependencies] = useState<TaskDependency[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  // Recargar tareas desde Supabase
  const fetchTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('id, title, start_date, due_date, status, grupo')
      .eq('project_id', projectId);
    if (!error && data) setTasks(data);
    setLoading(false);
  };

  // Cargar dependencias del proyecto (todas, no solo de la tarea seleccionada)
  const fetchDependencies = async () => {
    try {
      const deps = await loadTaskDependencies(projectId);
      // Convertir el resultado de loadTaskDependencies al tipo TaskDependency[]
      const typedDeps: TaskDependency[] = deps.map((dep) => ({
        task_id: dep.task_id,
        depends_on_id: dep.depends_on_id,
        from_task: dep.from_task,
        to_task: dep.to_task,
      }));
      setDependencies(typedDeps);
    } catch (error) {
      console.error('Error loading dependencies:', error);
    }
  };

  // Filtrar tareas según filtros
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Filtro por estado
      const matchesStatus =
        filters.status === 'all' ||
        (task.status && task.status === filters.status);
      // Filtro por rango de fechas
      let matchesDate = true;
      if (filters.dateRange.from) {
        matchesDate = task.start_date >= filters.dateRange.from;
      }
      if (matchesDate && filters.dateRange.to) {
        matchesDate = task.due_date <= filters.dateRange.to;
      }
      return matchesStatus && matchesDate;
    });
  }, [tasks, filters]);

  // DEBUG: Mostrar datos de tareas y filtradas
  console.log('tasks', tasks);
  console.log('filteredTasks', filteredTasks);

  // Agrupar tareas por grupo
  const grouped = useMemo(() => {
    const map: Record<string, MyOriginalTask[]> = {};
    filteredTasks.forEach((task) => {
      // Normalizar fechas al formato YYYY-MM-DD
      const start_date = task.start_date ? task.start_date.slice(0, 10) : '';
      const due_date = task.due_date ? task.due_date.slice(0, 10) : '';
      const grupo =
        task.grupo && task.grupo.trim()
          ? task.grupo
          : ('Sin grupo' as TaskGroup);
      if (!map[grupo]) map[grupo] = [];
      map[grupo].push({ ...task, start_date, due_date });
    });
    return map;
  }, [filteredTasks]);

  // Asignar color único a cada grupo
  const groupNames = Object.keys(grouped) as TaskGroup[];
  const groupColorMap = groupNames.reduce<Record<TaskGroup, string>>(
    (acc, grupo, idx) => {
      acc[grupo] = GROUP_COLORS[idx % GROUP_COLORS.length];
      return acc;
    },
    {} as Record<TaskGroup, string>
  );

  // Calcular el rango de fechas para el Gantt
  const dateRange = useMemo(() => {
    if (filteredTasks.length === 0) {
      const today = new Date();
      return {
        start: new Date(today.getFullYear(), today.getMonth(), 1),
        end: new Date(today.getFullYear(), today.getMonth() + 1, 0),
      };
    }

    const dates = filteredTasks.flatMap((task) => [
      new Date(task.start_date),
      new Date(task.due_date),
    ]);

    const start = new Date(Math.min(...dates.map((d) => d.getTime())));
    const end = new Date(Math.max(...dates.map((d) => d.getTime())));

    // Añadir margen de 7 días
    start.setDate(start.getDate() - 7);
    end.setDate(end.getDate() + 7);

    return { start, end };
  }, [filteredTasks]);

  // Adaptar tareas a formato ReactGantt
  const reactGanttTasks = useMemo(() => {
    const mapped = filteredTasks
      .map((task) => {
        // Forzar formato YYYY-MM-DD
        const start =
          typeof task.start_date === 'string'
            ? task.start_date.substring(0, 10)
            : '';
        const end =
          typeof task.due_date === 'string'
            ? task.due_date.substring(0, 10)
            : '';
        if (!start || !end) return null;
        const startDate = new Date(start);
        const dueDate = new Date(end);
        if (isNaN(startDate.getTime()) || isNaN(dueDate.getTime())) return null;
        return {
          id: task.id,
          text: task.title,
          start_date: start,
          due_date: end,
          grupo: task.grupo || ('Sin grupo' as TaskGroup),
        };
      })
      .filter((task) => task !== null);
    if (mapped.length === 0) {
      const today = new Date();
      const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      const dueDate = new Date(today.getFullYear(), today.getMonth(), 15);
      return [
        {
          id: 'dummy',
          text: 'Tarea de prueba larga',
          start_date: startDate.toISOString().slice(0, 10),
          due_date: dueDate.toISOString().slice(0, 10),
          grupo: 'Sin grupo',
        },
      ];
    }
    return mapped;
  }, [filteredTasks]);

  // DEBUG: Ver qué se pasa al Gantt
  console.log('Tareas para Gantt:', reactGanttTasks);

  // Adaptar dependencias al formato ReactGantt
  const reactGanttDependencies = useMemo(() => {
    return dependencies.map((dep, index) => ({
      id: `link_${index}`,
      source: dep.task_id,
      target: dep.depends_on_id,
      type: '0', // finish-to-start
    }));
  }, [dependencies]);

  // Configuración para ReactGantt
  const ganttConfig = useMemo(
    () => ({
      zoomLevel,
      groupNames,
      groupColorMap,
      dateRange,
    }),
    [zoomLevel, groupNames, groupColorMap, dateRange]
  );

  // Handlers para controles del Gantt
  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.2, 2));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.2, 0.5));
  };

  const handleFitToView = () => {
    setZoomLevel(1);
    // Aquí podrías implementar lógica para ajustar la vista a todas las tareas
  };

  const handleToday = () => {
    // Aquí podrías implementar lógica para ir a la fecha actual
    console.log('Ir a hoy');
  };

  const handleTimeScaleChange = (scale: string) => {
    setTimeScale(scale);
    // Aquí podrías implementar lógica para cambiar la escala de tiempo
    console.log('Cambiar escala de tiempo a:', scale);
  };

  // Handler para crear o editar tarea (persistente)
  const handleTaskSubmit = async (values: any) => {
    setLoading(true);
    if (editTask) {
      // Edición
      const { error } = await supabase
        .from('tasks')
        .update({
          title: values.name,
          start_date: values.start,
          due_date: values.end,
          grupo: values.grupo,
        })
        .eq('id', editTask.id);
      setLoading(false);
      if (!error) {
        setShowModal(false);
        setEditTask(null);
        fetchTasks();
      } else {
        alert('Error al editar tarea: ' + error.message);
      }
    } else {
      // Creación
      const { error } = await supabase.from('tasks').insert({
        title: values.name,
        start_date: values.start,
        due_date: values.end,
        grupo: values.grupo,
        status: 'Pendiente' as TaskStatus,
      });
      setLoading(false);
      if (!error) {
        setShowModal(false);
        fetchTasks();
      } else {
        alert('Error al crear tarea: ' + error.message);
      }
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setLoading(true);
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    setLoading(false);
    if (!error) fetchTasks();
    else alert('Error al eliminar tarea: ' + error.message);
  };

  // Cargar tareas al montar el componente
  useEffect(() => {
    fetchTasks();
    fetchDependencies();
  }, [projectId]);

  // Cargar asignaciones de recursos (con avatar y nombre/email)
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        // Consulta simplificada sin joins complejos
        const { data, error } = await supabase
          .from('task_assignments')
          .select('task_id, user_id')
          .in(
            'task_id',
            tasks.map((t) => t.id)
          );

        if (error) {
          console.log('Error cargando asignaciones:', error);
          setAssignments([]);
        } else {
          // Convertir a formato esperado para Assignment
          const formattedAssignments: Assignment[] = (data || []).map(
            (assignment) => ({
              task_id: assignment.task_id,
              user: {
                id: assignment.user_id,
                email: 'Usuario', // Valor por defecto
                full_name: 'Usuario', // Valor por defecto
                avatar_url: '',
              },
            })
          );
          setAssignments(formattedAssignments);
        }
      } catch (error) {
        console.log('Error en fetchAssignments:', error);
        setAssignments([]);
      }
    };

    // Solo cargar asignaciones si hay tareas
    if (tasks.length > 0) {
      fetchAssignments();
    } else {
      setAssignments([]);
    }
  }, [projectId, tasks]);

  // Antes de renderizar el iframe, guarda los datos en localStorage
  useEffect(() => {
    const data = {
      tasks: originalTasks,
      dependencies,
    };
    localStorage.setItem('ganttData', JSON.stringify(data));
  }, [originalTasks, dependencies]);

  // Escuchar cambios desde el iframe (postMessage)
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data && event.data.type === 'ganttData') {
        // Aquí puedes actualizar el estado global, enviar a backend, etc.
        // Por ahora solo logueamos:
        console.log('Datos actualizados desde el Gantt:', event.data);
        // Ejemplo: setTasks(event.data.tasks); setDependencies(event.data.dependencies);
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  if (loading) {
    return (
      <div className='flex flex-row gap-6 mb-3 animate-pulse'>
        <div className='min-w-[220px] bg-gray-100 rounded-xl border border-gray-100 shadow p-4 flex flex-col gap-4'>
          <div className='h-6 w-1/2 bg-gray-300 rounded mb-4' />
          {[1, 2, 3].map((i) => (
            <div key={i} className='h-4 w-3/4 bg-gray-200 rounded mb-2' />
          ))}
        </div>
        <div className='flex-1 flex flex-col items-center justify-center'>
          <div className='h-8 w-1/2 bg-gray-200 rounded mb-4' />
          <div className='h-6 w-2/3 bg-gray-100 rounded mb-2' />
          <div className='h-6 w-2/3 bg-gray-100 rounded mb-2' />
        </div>
      </div>
    );
  }

  console.log('Tareas para Gantt:', reactGanttTasks);
  return (
    <div className='flex flex-col gap-4 mb-3 w-full'>
      {/* Controles de dependencias */}
      <DependencyControls
        selectedTaskId={selectedTaskId}
        tasks={tasks}
        onDependencyAdded={() => {
          fetchTasks();
          fetchDependencies();
        }}
        projectId={projectId}
        dependencies={dependencies}
      />
      {/* Controles superiores: Filtros, controles del Gantt y botón alineados */}
      <div className='flex flex-wrap items-center gap-4 justify-center mb-4'>
        <div className='flex flex-wrap items-center gap-2'>
          <GanttFilters onFilterChange={setFilters} />
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <GanttControls
            viewMode={timeScale}
            onChange={handleTimeScaleChange}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onFitToView={handleFitToView}
            onToday={handleToday}
          />
          <button
            className='bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold shadow h-12 hover:bg-blue-700 transition-colors'
            onClick={() => setShowModal(true)}>
            + Añadir tarea
          </button>
        </div>
      </div>
      <div className='flex flex-row w-full gap-6 items-start'>
        {/* Panel izquierdo: grupos y tareas */}
        <div className='min-w-[220px] max-w-[260px] w-[220px] bg-white rounded-xl border border-gray-100 shadow p-4 flex flex-col gap-4 mt-0'>
          <h3 className='text-lg font-bold text-gray-700 mb-2'>Grupos</h3>
          <div className='flex flex-col gap-4'>
            {groupNames.map((grupo) => (
              <div key={grupo} className=''>
                <div className='flex items-center gap-2 mb-1'>
                  <span
                    className='inline-block w-3 h-3 rounded-full'
                    style={{ background: groupColorMap[grupo] }}
                  />
                  <span className='font-semibold text-gray-700'>{grupo}</span>
                </div>
                <ul className='ml-5 text-sm text-gray-500'>
                  {grouped[grupo]
                    .filter((task) => {
                      // Validar fechas en formato YYYY-MM-DD
                      const isValidDate = (date: string) =>
                        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
                        !isNaN(new Date(date).getTime());
                      return (
                        task.start_date &&
                        task.due_date &&
                        isValidDate(task.start_date) &&
                        isValidDate(task.due_date)
                      );
                    })
                    .map((task) => (
                      <li
                        key={task.id}
                        className={`mb-1 truncate flex items-center gap-2 ${
                          selectedTaskId === task.id
                            ? 'bg-blue-50 text-blue-700 rounded'
                            : ''
                        }`}>
                        <span
                          className='cursor-pointer hover:underline'
                          onClick={() => {
                            setSelectedTaskId(
                              selectedTaskId === task.id ? null : task.id
                            );
                            if (onTaskSelect) {
                              onTaskSelect(task.id);
                            } else {
                              setEditTask(task);
                              setShowModal(true);
                            }
                          }}>
                          {task.title}
                        </span>
                        <button
                          className='text-red-500 hover:text-red-700 text-xs ml-2'
                          onClick={() => setTaskToDelete(task.id)}
                          title='Eliminar tarea'>
                          ✕
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        {/* Gantt principal */}
        <div className='w-full flex flex-col items-center justify-center'>
          <h2 className='text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100 mb-4 text-center'>
            Línea de Tiempo de Proyectos
          </h2>
          <div className='w-full max-w-3xl min-h-[500px] bg-gray-50 rounded-2xl shadow-lg border border-gray-200 p-8 flex items-center justify-center'>
            <div className='w-full'>
              <ReactGantt
                tasks={reactGanttTasks.map((task) => ({
                  ...task,
                  grupo: task.grupo as TaskGroup,
                }))}
                groupNames={groupNames}
              />
            </div>
          </div>
        </div>
      </div>
      <div className='mt-8'>
        <WorkloadView projectId={projectId} />
      </div>
      {/* Modal para crear/editar tarea */}
      {showModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40'>
          <div
            className='bg-white rounded-xl shadow-2xl w-full max-w-6xl mx-auto'
            style={{
              maxWidth: '1800px',
              width: '100%',
              maxHeight: '95vh',
              overflowY: 'auto',
            }}>
            <div className='p-4'>
              <button
                className='absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold'
                onClick={() => {
                  setShowModal(false);
                  setEditTask(null);
                }}
                aria-label='Cerrar'>
                ×
              </button>
              <h2 className='text-lg font-bold mb-4'>
                {editTask ? 'Editar Tarea' : 'Nueva Tarea'}
              </h2>
              <TaskForm
                onSubmit={handleTaskSubmit}
                initialValues={
                  editTask
                    ? {
                        name: editTask.title,
                        start: editTask.start_date,
                        end: editTask.due_date,
                        grupo: editTask.grupo || 'Otros',
                      }
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      )}
      {/* Modal de confirmación para eliminar tarea */}
      {taskToDelete && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40'>
          <div className='bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm relative'>
            <h2 className='text-lg font-bold mb-4'>¿Eliminar tarea?</h2>
            <p className='mb-6'>
              ¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se
              puede deshacer.
            </p>
            <div className='flex justify-end gap-3'>
              <button
                className='px-4 py-2 rounded bg-gray-200 hover:bg-gray-300'
                onClick={() => setTaskToDelete(null)}>
                Cancelar
              </button>
              <button
                className='px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700'
                onClick={async () => {
                  await handleDeleteTask(taskToDelete);
                  setTaskToDelete(null);
                }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

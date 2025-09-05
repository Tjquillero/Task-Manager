'use client';
import { useState, useEffect, useCallback } from 'react';
import supabase from '@/lib/supabase/client';
import NewEventModal from './NewEventModal';
import toast, { Toaster } from 'react-hot-toast';
import { useTaskSync } from '../../../TaskSyncContext';
import React from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { EventApi, DateSelectArg, EventClickArg } from '@fullcalendar/core';
import { Task, CalendarEvent, TaskStatus, TaskGroup } from '@/types/task';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import { useTasksSWR } from '@/lib/supabase/tasks';

// Tipo específico para tareas de Supabase
interface SupabaseTask {
  id: string;
  title: string;
  start_date: string; // ISO format from Supabase
  due_date: string; // ISO format from Supabase
  status: string;
  grupo?: string;
  description?: string;
  project_id?: string;
}

interface TaskCalendarProps {
  projectId: string;
  onTaskCreated?: () => void;
}

export default function TaskCalendar({
  projectId,
  onTaskCreated,
}: TaskCalendarProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const {
    error,
    loading: errorLoading,
    executeWithErrorHandling,
  } = useErrorHandler();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<CalendarEvent | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{
    start: Date;
    end: Date;
  } | null>(null);
  const [grupo, setGrupo] = useState<TaskGroup>('Otros');
  const [calendarTitle, setCalendarTitle] = useState('');
  const [calendarStart, setCalendarStart] = useState<string>('');
  const [calendarEnd, setCalendarEnd] = useState<string>('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('Pendiente');
  const { reloadFlag, triggerReload } = useTaskSync();

  useEffect(() => {
    const channel = supabase
      .channel('tasks-calendar-sync')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `project_id=eq.${projectId}`,
        },
        () => {
          triggerReload();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, triggerReload]);

  const { data: swrTasks, isLoading: loading, error: errorSWR } = useTasksSWR(projectId);

  useEffect(() => {
    if (swrTasks) {
      const uniqueTasks = Array.from(
        new Map(swrTasks.map((task) => [task.id, task])).values()
      );
      const calendarEvents = uniqueTasks.map((task: SupabaseTask) => ({
        id: task.id,
        title: task.title,
        start: new Date(task.start_date),
        end: new Date(new Date(task.due_date).getTime() + 24 * 60 * 60 * 1000),
        allDay: true,
        status: task.status as TaskStatus,
        grupo: task.grupo as TaskGroup | undefined,
        description: task.description,
      }));
      setEvents(calendarEvents);
    } else {
      setEvents([]);
    }
  }, [swrTasks]);

  const resetForm = () => {
    setCalendarTitle('');
    setCalendarStart('');
    setCalendarEnd('');
    setGrupo('Otros');
    setDescription('');
    setStatus('Pendiente');
    setEditingTask(null);
    setSelectedSlot(null);
  };

  const handleSaveEvent = async () => {
    if (!selectedSlot && !editingTask) return;

    // Validación robusta de campos obligatorios
    const title = calendarTitle?.trim() || '';
    const start_date = calendarStart?.trim() || '';
    const due_date = calendarEnd?.trim() || '';
    const grupoValue = grupo?.trim() || '';
    const descriptionValue = description?.trim() || null;

    if (!title || !start_date || !due_date || !grupoValue) {
      toast.error(
        'Por favor, completa todos los campos obligatorios: título, fechas y grupo.'
      );
      return;
    }

    await executeWithErrorHandling(
      async () => {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          throw new Error('No se pudo obtener el usuario autenticado.');
        }

        const taskData = {
          title,
          start_date,
          due_date,
          project_id: projectId,
          status: status,
          created_by: user.id,
          grupo: grupoValue,
          description: descriptionValue === '' ? null : descriptionValue,
        };

        let result;
        if (editingTask) {
          // Actualizar tarea existente
          result = await supabase
            .from('tasks')
            .update(taskData)
            .eq('id', editingTask.id)
            .select();
        } else {
          // Crear nueva tarea
          result = await supabase.from('tasks').insert([taskData]).select();
        }

        if (result.error) {
          // Mostrar el mensaje exacto de Supabase si está disponible
          toast.error(
            result.error.message || 'Error desconocido al crear la tarea.'
          );
          throw result.error;
        }

        setModalOpen(false);
        resetForm();

        if (onTaskCreated) onTaskCreated();
        // SWR revalidará automáticamente

        return true;
      },
      'Error al guardar la tarea',
      editingTask
        ? 'Tarea actualizada correctamente'
        : 'Tarea creada correctamente'
    );
  };

  const handleDelete = async (taskId: string) => {
    await executeWithErrorHandling(
      async () => {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('id', taskId);
        if (error) {
          throw error;
        }

        // SWR revalidará automáticamente
        if (onTaskCreated) onTaskCreated();

        return true;
      },
      'Error al eliminar la tarea',
      'Tarea eliminada correctamente'
    );
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = events.find((e) => e.id === clickInfo.event.id);
    if (!event) return;

    // Mostrar opciones: editar o eliminar
    const action = window.confirm(
      `Tarea: ${event.title}\n\n¿Qué deseas hacer?\n\nOK - Editar tarea\nCancelar - Eliminar tarea`
    );

    if (action) {
      // Editar tarea
      setEditingTask(event);
      setCalendarTitle(event.title);
      setCalendarStart(event.start.toISOString().slice(0, 10));
      setCalendarEnd(
        new Date(event.end.getTime() - 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10)
      );
      setGrupo((event.grupo || 'Otros') as TaskGroup);
      setDescription(event.description || '');
      setStatus((event.status || 'Pendiente') as TaskStatus);
      setModalOpen(true);
    } else {
      // Eliminar tarea
      if (
        window.confirm(
          `¿Estás seguro de que quieres eliminar la tarea "${event.title}"?`
        )
      ) {
        handleDelete(event.id);
      }
    }
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setSelectedSlot({ start: selectInfo.start, end: selectInfo.end });
    resetForm();

    const startStr = selectInfo.start.toISOString().slice(0, 10);
    const endDate = new Date(selectInfo.end.getTime() - 24 * 60 * 60 * 1000);
    const endStr = endDate.toISOString().slice(0, 10);

    setCalendarStart(startStr);
    setCalendarEnd(endStr);
    setModalOpen(true);
  };

  const statusColors: Record<TaskStatus, string> = {
    Pendiente: '#ffcb00',
    'En Progreso': '#579bfc',
    Listo: '#00c875',
    'En Revisión': '#ff6b6b',
    Cancelado: '#6c757d',
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    const backgroundColor =
      statusColors[event.status || 'Pendiente'] || '#bdbdbd';
    const color = event.status === 'Listo' ? '#fff' : '#222';
    const fontWeight = event.status === 'Listo' ? 700 : 600;

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 1,
        color,
        border: 'none',
        fontWeight,
        fontFamily: 'Inter, sans-serif',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'block',
        letterSpacing: '0.2px',
        fontSize: 13,
        padding: '3px 8px',
        minHeight: 24,
        height: 'auto',
        margin: '1px 0',
        lineHeight: '18px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    };
  };

  const fullCalendarEvents = events.map((event) => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: new Date(event.end.getTime() + 24 * 60 * 60 * 1000),
    allDay: true,
    extendedProps: {
      status: event.status,
      grupo: event.grupo,
      description: event.description,
    },
  }));

  // El renderizado condicional de loading y error se mueve dentro del return principal

  function renderEventContent(eventInfo: { event: EventApi }) {
    const status = eventInfo.event.extendedProps.status;
    const grupo = eventInfo.event.extendedProps.grupo;

    return (
      <div
        className='truncate px-2 py-1 rounded-lg font-semibold text-xs cursor-pointer hover:opacity-80 transition-opacity'
        style={
          eventStyleGetter({
            id: eventInfo.event.id,
            title: eventInfo.event.title,
            start: eventInfo.event.start!,
            end: eventInfo.event.end!,
            status: status,
            grupo: grupo,
          }).style
        }
        title={`${eventInfo.event.title}\nEstado: ${status}\nGrupo: ${
          grupo || 'Sin grupo'
        }`}>
        <div className='font-semibold'>{eventInfo.event.title}</div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div>
        <Toaster position='top-right' />
        {/* Renderizado condicional de loading y error dentro del return principal */}
        {loading ? (
          <div className='flex flex-col items-center justify-center h-64 w-full animate-pulse'>
            <div className='h-8 w-1/3 bg-gray-200 rounded mb-4' />
            <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
            <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
            <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
          </div>
        ) : errorSWR ? (
          <div className='p-6 bg-red-50 border border-red-200 rounded-lg shadow-sm'>
            <h2 className='text-xl font-bold text-red-700 mb-2'>
              Error al cargar el calendario
            </h2>
            <p className='text-red-600 mb-4'>
              Ha ocurrido un error al cargar las tareas. Por favor, intenta
              recargar la página.
            </p>
            <p className='text-red-600 mb-2'>
              {errorSWR instanceof Error ? errorSWR.message : String(errorSWR)}
            </p>
            <button
              className='px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors'
              onClick={() => window.location.reload()}>
              Recargar página
            </button>
          </div>
        ) : (
          <>
            {modalOpen && (selectedSlot || editingTask) && (
              <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
                <div className='bg-white dark:bg-[#232329] rounded-xl shadow-2xl p-6 w-full max-w-md relative max-h-[90vh] overflow-y-auto'>
                  <button
                    className='absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold'
                    onClick={() => {
                      setModalOpen(false);
                      resetForm();
                    }}
                    aria-label='Cerrar'>
                    ×
                  </button>
                  <h2 className='text-xl font-bold mb-6 text-gray-800 dark:text-white'>
                    {editingTask ? 'Editar tarea' : 'Crear nueva tarea'}
                  </h2>

                  <div className='space-y-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                        Título *
                      </label>
                      <input
                        type='text'
                        className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'
                        placeholder='Título de la tarea'
                        value={calendarTitle}
                        onChange={(e) => setCalendarTitle(e.target.value)}
                        autoFocus
                        required
                      />
                    </div>

                    <div className='grid grid-cols-2 gap-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                          Fecha inicio *
                        </label>
                        <input
                          type='date'
                          className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'
                          value={calendarStart}
                          onChange={(e) => setCalendarStart(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                          Fecha fin *
                        </label>
                        <input
                          type='date'
                          className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'
                          value={calendarEnd}
                          onChange={(e) => setCalendarEnd(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className='grid grid-cols-2 gap-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                          Estado
                        </label>
                        <select
                          value={status}
                          onChange={(e) =>
                            setStatus(e.target.value as TaskStatus)
                          }
                          className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'>
                          <option value='Pendiente'>Pendiente</option>
                          <option value='En Progreso'>En Progreso</option>
                          <option value='En Revisión'>En Revisión</option>
                          <option value='Listo'>Listo</option>
                          <option value='Cancelado'>Cancelado</option>
                        </select>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                          Grupo
                        </label>
                        <select
                          value={grupo}
                          onChange={(e) =>
                            setGrupo(e.target.value as TaskGroup)
                          }
                          className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'>
                          <option value='Zona Verde'>Zona Verde</option>
                          <option value='Zona Dura'>Zona Dura</option>
                          <option value='Zona Playa'>Zona Playa</option>
                          <option value='Obra Civil'>Obra Civil</option>
                          <option value='Otros'>Otros</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                        Descripción
                      </label>
                      <textarea
                        className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none'
                        rows={3}
                        placeholder='Descripción de la tarea (opcional)'
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>

                    <button
                      className='bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg w-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                      onClick={handleSaveEvent}
                      disabled={
                        !calendarTitle || !calendarStart || !calendarEnd
                      }>
                      {editingTask ? 'Actualizar tarea' : 'Crear tarea'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className='h-[600px] mt-4 w-full'>
              <div className='rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-white dark:bg-[#18181b] dark:border-gray-700 w-full'>
                <FullCalendar
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  initialView='dayGridMonth'
                  headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay',
                  }}
                  locale={esLocale}
                  selectable={true}
                  select={handleDateSelect}
                  events={fullCalendarEvents}
                  eventClick={handleEventClick}
                  height={600}
                  eventContent={renderEventContent}
                  dayMaxEvents={true}
                  moreLinkClick='popover'
                  eventDisplay='block'
                  selectMirror={true}
                  unselectAuto={true}
                  selectConstraint={{
                    start: '00:00',
                    end: '24:00',
                  }}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}

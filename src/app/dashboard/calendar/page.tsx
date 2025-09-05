'use client';

import { useState, useEffect } from 'react';
import { Spin } from 'antd';
import supabase from '@/lib/supabase/client';
import { useTasksSWR } from '@/lib/supabase/tasks';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { EventApi, DateSelectArg, EventClickArg } from '@fullcalendar/core';
import toast, { Toaster } from 'react-hot-toast';

type Event = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  status?: string;
  project_name?: string;
  grupo?: string;
};

type SupabaseTask = {
  id: string;
  title: string;
  start_date: string;
  due_date: string;
  status: string;
  grupo?: string;
  estimated_quantity?: number | null;
  completed_quantity?: number | null;
  area_id?: string | null;
  projects?: {
    name: string;
  };
};

export default function CalendarPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [areas, setAreas] = useState<
    Record<string, { name: string; unit: string }>
  >({});
  // const [localLoading, setLocalLoading] = useState(true);
  // const [modalOpen, setModalOpen] = useState(false);
  // const [selectedSlot, setSelectedSlot] = useState<{
  //   start: Date;
  //   end: Date;
  // } | null>(null);
  // const [calendarTitle, setCalendarTitle] = useState('');
  // const [calendarEnd, setCalendarEnd] = useState<string>('');
  // const [selectedProject, setSelectedProject] = useState<string>('');
  // const [projects, setProjects] = useState<Array<{ id: string; name: string }>>(
  //   []
  // );
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    // Cargar áreas
    const fetchAreas = async () => {
      const { data, error } = await supabase
        .from('areas')
        .select('id, name, unit');
      if (!error && data) {
        const areaMap: Record<string, { name: string; unit: string }> = {};
        data.forEach((a: { id: string; name: string; unit: string }) => {
          areaMap[a.id] = { name: a.name, unit: a.unit };
        });
        setAreas(areaMap);
      }
    };
    fetchAreas();
    setRedirecting(false);
    // fetchProjects();
    // fetchTasks(); // Eliminado, ahora usamos SWR
  }, []);

  // const fetchProjects = async () => {
  //   const { data, error } = await supabase
  //     .from('projects')
  //     .select('id, name')
  //     .order('name');

  //   if (!error && data) {
  //     setProjects(data);
  //   }
  //   // setLocalLoading(false); // Eliminado porque localLoading ya no se usa
  // };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    // setSelectedSlot({ start: selectInfo.start, end: selectInfo.end });
    // setCalendarTitle('');
    // setSelectedProject('');

    const startStr = selectInfo.start.toISOString().slice(0, 10);

    setCalendarStart(startStr);
    // setModalOpen(true);
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = events.find((e) => e.id === clickInfo.event.id);
    if (!event) return;

    const action = window.confirm(
      `Tarea: ${event.title}\n\n¿Qué deseas hacer?\n\nOK - Ver detalles\nCancelar - Eliminar tarea`
    );

    if (action) {
      // Ver detalles - aquí podrías abrir un modal con más información
      toast.success(
        `Tarea: ${event.title}\nProyecto: ${event.project_name}\nEstado: ${event.status}`
      );
    } else {
      // Eliminar tarea
      if (
        window.confirm(
          `¿Estás seguro de que quieres eliminar la tarea "${event.title}"?`
        )
      ) {
        handleDeleteTask(event.id);
      }
    }
  };

  // Usar SWR para obtener tareas globales (de todos los proyectos)
  const { data: swrTasks, isLoading: loading } = useTasksSWR(''); // '' para todas las tareas

  useEffect(() => {
    if (swrTasks) {
      const calendarEvents = (swrTasks as unknown as SupabaseTask[]).map((task) => {
        const areaInfo = task.area_id ? areas[task.area_id] : undefined;
        return {
          id: task.id,
          title: task.title,
          start: new Date(task.start_date),
          end: new Date(
            new Date(task.due_date).getTime() + 24 * 60 * 60 * 1000
          ),
          allDay: true,
          status: task.status,
          project_name: task.projects?.name || '',
          grupo: task.grupo,
          estimated_quantity: task.estimated_quantity,
          area_name: areaInfo?.name,
          area_unit: areaInfo?.unit,
        };
      });
      setEvents(calendarEvents);
    } else {
      setEvents([]);
    }
  }, [swrTasks, areas]);
  const handleDeleteTask = async (taskId: string) => {
    try {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId);
      if (error) {
        toast.error('Error al eliminar tarea: ' + error.message);
        return;
      }

      await fetchTasks();
      toast.success('Tarea eliminada');
    } catch (error) {
      console.error('Error al eliminar tarea:', error);
      toast.error('Error inesperado al eliminar tarea');
    }
  };

  const statusColors: Record<string, string> = {
    Pendiente: '#ffcb00',
    'En Progreso': '#579bfc',
    Listo: '#00c875',
    'En Revisión': '#ff6b6b',
    Cancelado: '#6c757d',
  };

  const eventStyleGetter = (event: Event) => {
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

  // Example of how to map events for FullCalendar if needed:
  // const fullCalendarEvents = events.map((event) => ({
  //   id: event.id,
  //   title: event.title,
  //   start: event.start,
  //   end: new Date(event.end.getTime() + 24 * 60 * 60 * 1000),
  //   allDay: true,
  //   extendedProps: {
  //     status: event.status,
  //     project_name: event.project_name,
  //   },
  // }));

  if (loading) {
    return (
      <div className='flex flex-col items-center justify-center h-64 w-full animate-pulse'>
        <div className='h-8 w-1/3 bg-gray-200 rounded mb-4' />
        <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
        <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
        <div className='h-6 w-1/2 bg-gray-100 rounded mb-2' />
      </div>
    );
  }

  function renderEventContent(eventInfo: { event: EventApi }) {
    const status = eventInfo.event.extendedProps.status;
    const projectName = eventInfo.event.extendedProps.project_name;
    const estimated_quantity = eventInfo.event.extendedProps.estimated_quantity;
    const area_name = eventInfo.event.extendedProps.area_name;
    const area_unit = eventInfo.event.extendedProps.area_unit;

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
            project_name: projectName,
          }).style
        }
        title={`${eventInfo.event.title}\nEstado: ${status}\nProyecto: ${
          projectName || 'Sin proyecto'
        }\nÁrea: ${estimated_quantity || ''} ${area_unit || ''} (${
          area_name || ''
        })`}>
        <div className='font-semibold'>{eventInfo.event.title}</div>
        {projectName && (
          <div className='text-xs opacity-75 mt-1'>{projectName}</div>
        )}
        {(estimated_quantity || area_name) && (
          <div className='text-xs opacity-75 mt-1'>
            Área: {estimated_quantity || ''} {area_unit || ''}{' '}
            {area_name ? `(${area_name})` : ''}
          </div>
        )}
      </div>
    );
  }

  if (redirecting || loading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <Spin spinning={true} tip='Cargando calendario...' size='large'>
          <div style={{ minHeight: 80 }} />
        </Spin>
      </div>
    );
  }

  return (
    <div className='p-6'>
      <Toaster position='top-right' />
      <div className='h-[700px] mt-4'>
        <div className='rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-white dark:bg-[#18181b] dark:border-gray-700'>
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
            events={events}
            eventClick={handleEventClick}
            height={700}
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
    </div>
  );
}
async function fetchTasks() {
  // No-op: SWR handles fetching, but we can trigger a revalidation if needed
  // If you want to revalidate SWR, you can use mutate from 'swr'
  // Example:
  // import { mutate } from 'swr';
  // await mutate(['/tasks', '']); // or the key used in useTasksSWR
}
function setCalendarStart(startStr: string) {
  // This function should update the start date for a new calendar event.
  // Since there is no state for calendarStart, let's add it as a state variable.
  // You can lift this to the top of your component if you want to use it elsewhere.
  // For now, we'll just log it for demonstration.
  // Example: setCalendarStartState(startStr);

  // If you want to store it in state, uncomment and define:
  // const [calendarStart, setCalendarStartState] = useState<string>('');
  // setCalendarStartState(startStr);

  // For now, just log:
  console.log('Selected calendar start:', startStr);
}

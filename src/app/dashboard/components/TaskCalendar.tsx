// src/components/TaskCalendar.tsx
'use client';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import '@fullcalendar/daygrid/main.css';
import '@fullcalendar/timegrid/main.css';
import esLocale from '@fullcalendar/core/locales/es';
import { EventApi } from '@fullcalendar/core';

// Definir el tipo de evento compatible con FullCalendar
type Event = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  status?: string;
  extendedProps?: { status?: string };
};

export default function TaskCalendar({ projectId }: { projectId: string }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      const { data: tasks, error } = await supabase
        .from('tasks')
        .select('id, title, due_date, status, created_at')
        .eq('project_id', projectId)
        .not('due_date', 'is', null);

      if (!error && tasks) {
        const calendarEvents = tasks.map((task) => ({
          id: task.id,
          title: task.title,
          start: new Date(task.due_date),
          end: new Date(task.due_date),
          allDay: true,
          status: task.status,
        }));
        setEvents(calendarEvents);
      }
      setLoading(false);
    };

    fetchTasks();
  }, [projectId]);

  // Colores básicos por estado
  const eventStyleGetter = (event: Event) => {
    let backgroundColor = '#3174ad';
    if (event.status === 'done' || event.status === 'Listo')
      backgroundColor = '#4CAF50';
    if (event.status === 'pending' || event.status === 'Pendiente')
      backgroundColor = '#FFC107';
    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block',
      },
    };
  };

  // Render personalizado de evento para FullCalendar
  function renderEventContent(eventInfo: { event: EventApi }) {
    return (
      <div
        className='truncate px-2 py-1 rounded-lg font-semibold text-xs shadow-md cursor-pointer border border-white'
        style={
          eventStyleGetter({
            id: eventInfo.event.id,
            title: eventInfo.event.title,
            start: eventInfo.event.start as Date,
            end: eventInfo.event.end as Date,
            status: eventInfo.event.extendedProps.status,
          }).style
        }
        title={eventInfo.event.title}>
        {eventInfo.event.title}
      </div>
    );
  }

  if (loading) {
    return (
      <div className='flex justify-center items-center h-64'>
        Cargando calendario...
      </div>
    );
  }

  // Adaptar eventos a formato FullCalendar
  const fullCalendarEvents = events.map((event) => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end,
    allDay: true,
    extendedProps: { status: event.status },
  }));

  return (
    <div className='h-[600px] mt-4'>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView='dayGridMonth'
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        locale={esLocale}
        events={fullCalendarEvents}
        height={600}
        eventContent={renderEventContent}
      />
    </div>
  );
}

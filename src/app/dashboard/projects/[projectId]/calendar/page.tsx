'use client';
import Tabs from '../Tabs';
import TaskCalendar from '../components/TaskCalendar';
import { useTaskSync } from '../../../TaskSyncContext';

export default function CalendarPage({
  params,
}: {
  params: { projectId: string };
}) {
  const { projectId } = params;
  const { triggerReload } = useTaskSync();

  // Función para forzar recarga en el Kanban (global)
  const handleTaskCreated = () => {
    triggerReload();
  };

  return (
    <div className='p-6'>
      <Tabs projectId={projectId} />
      <h1 className='text-2xl font-bold mb-6'>Calendario</h1>
      <TaskCalendar projectId={projectId} onTaskCreated={handleTaskCreated} />
    </div>
  );
}

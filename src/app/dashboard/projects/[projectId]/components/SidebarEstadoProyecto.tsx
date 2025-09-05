import React, { useMemo } from 'react';
import { TaskStatus } from '@/types/task';

interface ProjectTask {
  status: TaskStatus;
  title?: string;
  due_date?: string | null;
}

interface SidebarEstadoProyectoProps {
  tasks: ProjectTask[];
  projectName: string;
}

function getProgress(pendientes: number, enProgreso: number, listo: number) {
  const total = pendientes + enProgreso + listo;
  if (total === 0) return 0;
  return Math.round((listo / total) * 100);
}

function getMotivation(progress: number) {
  if (progress === 100) return '¡Proyecto completado! 🎉';
  if (progress >= 75) return '¡Muy cerca de la meta!';
  if (progress >= 50) return '¡Vas por la mitad!';
  if (progress > 0) return '¡Sigue avanzando!';
  return '¡Comienza a trabajar en tus tareas!';
}

function getNextDueTasks(tasks: ProjectTask[], max = 3) {
  // Solo tareas pendientes o en progreso con due_date futura
  const now = new Date();
  return tasks
    .filter(
      (t) =>
        (t.status === 'Pendiente' || t.status === 'En Progreso') &&
        t.due_date &&
        new Date(t.due_date) >= now
    )
    .sort(
      (a, b) =>
        new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime()
    )
    .slice(0, max);
}

export default function SidebarEstadoProyecto({
  tasks,
  projectName,
}: SidebarEstadoProyectoProps) {
  const pendientes = tasks.filter((t) => t.status === 'Pendiente').length;
  const enProgreso = tasks.filter((t) => t.status === 'En Progreso').length;
  const listo = tasks.filter((t) => t.status === 'Listo').length;
  const progress = getProgress(pendientes, enProgreso, listo);
  const motivation = getMotivation(progress);
  const nextDueTasks = useMemo(() => getNextDueTasks(tasks), [tasks]);

  return (
    <aside className='bg-white rounded-2xl shadow-md p-6 min-w-[220px] max-w-xs mx-auto border border-blue-100 flex flex-col gap-6'>
      <div>
        <div className='flex items-center gap-2 mb-1'>
          <span className='inline-block w-4 h-4 rounded-full bg-[#2563eb]'></span>
          <h3 className='font-bold text-2xl text-[#2563eb] leading-tight'>
            Estado del Proyecto
          </h3>
        </div>
        {projectName && (
          <div
            className='ml-6 text-sm text-gray-500 font-medium mb-2 truncate'
            title={projectName}>
            {projectName}
          </div>
        )}
        <div className='flex flex-col gap-2'>
          <div className='flex items-center gap-3'>
            <span className='inline-block w-3 h-3 rounded-full bg-[#2563eb]'></span>
            <span className='text-blue-700 font-medium'>Pendientes</span>
            <span className='font-bold ml-auto text-blue-800'>
              ({pendientes})
            </span>
          </div>
          <div className='flex items-center gap-3'>
            <span className='inline-block w-3 h-3 rounded-full bg-yellow-400'></span>
            <span className='text-yellow-600 font-medium'>En progreso</span>
            <span className='font-bold ml-auto text-yellow-700'>
              ({enProgreso})
            </span>
          </div>
          <div className='flex items-center gap-3'>
            <span className='inline-block w-3 h-3 rounded-full bg-teal-400'></span>
            <span className='text-teal-600 font-medium'>Listo</span>
            <span className='font-bold ml-auto text-teal-700'>({listo})</span>
          </div>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className='flex flex-col gap-2'>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-gray-500'>Progreso</span>
          <span className='text-sm font-semibold text-blue-700'>
            {progress}%
          </span>
        </div>
        <div className='w-full h-3 bg-gray-100 rounded-full overflow-hidden'>
          <div
            className='h-3 rounded-full bg-gradient-to-r from-blue-400 via-teal-400 to-green-400 transition-all duration-500'
            style={{ width: `${progress}%` }}></div>
        </div>
        <span className='text-xs text-gray-500 mt-1'>{motivation}</span>
      </div>

      {/* Próximos vencimientos */}
      {nextDueTasks.length > 0 && (
        <div>
          <div className='text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2'>
            <svg
              width='18'
              height='18'
              fill='none'
              viewBox='0 0 24 24'
              className='inline-block text-blue-400'>
              <path
                d='M8 7V3M16 7V3M4 11H20M5 21H19C20.1046 21 21 20.1046 21 19V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V19C3 20.1046 3.89543 21 5 21Z'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
            Próximos vencimientos
          </div>
          <ul className='flex flex-col gap-1'>
            {nextDueTasks.map((t, i) => (
              <li
                key={i}
                className='flex items-center gap-2 text-xs text-gray-700'>
                <span className='truncate max-w-[120px]' title={t.title}>
                  {t.title}
                </span>
                <span className='ml-auto text-gray-500'>
                  {t.due_date
                    ? new Date(t.due_date).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: '2-digit',
                        year: '2-digit',
                      })
                    : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}

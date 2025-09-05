'use client';
import React, { memo } from 'react';
import { Task } from '@/types/task';

interface KanbanCardProps {
  task: Task;
  highlighted: string | null;
  isDragging: boolean;
  columnColors: Record<string, string>;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

/**
 * Componente memoizado para las tarjetas del tablero Kanban
 * Solo se renderiza cuando cambian sus props
 */
const KanbanCard: React.FC<KanbanCardProps> = memo(
  function KanbanCard({
    task,
    highlighted,
    isDragging,
    columnColors,
    onDelete,
    onEdit,
  }: KanbanCardProps) {
    return (
      <div
        className={`bg-white dark:bg-[#2a2a2a] rounded-lg shadow-md p-3 flex flex-col gap-2 border border-gray-100 dark:border-gray-700 hover:shadow-lg relative transition-all duration-200 ${
          highlighted === task.id ? 'ring-4 ring-blue-300 scale-105 z-10' : ''
        } ${
          isDragging
            ? 'scale-105 shadow-2xl z-20 opacity-90 border-blue-400'
            : ''
        }`}
        style={{
          minHeight: 70,
          cursor: isDragging ? 'grabbing' : 'grab',
          boxShadow: isDragging ? '0 8px 32px 0 rgba(0,0,0,0.25)' : undefined,
        }}
        role='article'
        aria-label={`Tarea: ${task.title}`}
        tabIndex={0}>
        <h3 className='font-semibold text-gray-800 dark:text-gray-200 text-base truncate'>
          {task.title}
        </h3>
        {/* Área de la tarea */}
        {task.area && (
          <span
            className='text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900 px-2 py-1 rounded font-semibold'
            aria-label={`Área de la tarea: ${task.area}`}>
            Área: {task.area}
          </span>
        )}
        {task.grupo && (
          <span
            className='text-xs text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded'
            aria-label={`Grupo: ${task.grupo}`}>
            {task.grupo}
          </span>
        )}
        <div className='flex gap-1 mt-2'>
          <button
            onClick={() => onDelete(task.id)}
            className='text-red-500 hover:text-red-600 text-xs border border-red-200 dark:border-red-800 rounded px-1 py-1 bg-white dark:bg-[#2a2a2a] bg-opacity-80 transition-colors'
            aria-label={`Eliminar tarea: ${task.title}`}
            tabIndex={0}>
            Eliminar
          </button>
          <button
            onClick={() => onEdit(task)}
            className='text-blue-500 hover:text-blue-700 text-xs border border-blue-200 dark:border-blue-800 rounded px-1 py-1 bg-white dark:bg-[#2a2a2a] bg-opacity-80 transition-colors'
            aria-label={`Editar tarea: ${task.title}`}
            tabIndex={0}>
            Editar
          </button>
        </div>
        {/* Etiqueta de estado */}
        <span
          className='inline-block text-xs font-bold px-2 py-1 rounded-full'
          style={{
            background: columnColors[task.status],
            color: '#fff',
            width: 'fit-content',
          }}
          aria-label={`Estado: ${task.status}`}>
          {task.status}
        </span>
        {/* Fechas de la tarea - mejora visual y accesibilidad */}
        {(task.start_date || task.due_date) && (
          <div className='flex flex-col gap-1 mt-1 text-xs'>
            {task.start_date && (
              <span
                className='flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400'
                aria-label={`Fecha de inicio: ${task.start_date}`}>
                <svg
                  width='14'
                  height='14'
                  fill='none'
                  viewBox='0 0 24 24'
                  aria-hidden='true'>
                  <rect
                    x='3'
                    y='4'
                    width='18'
                    height='18'
                    rx='2'
                    stroke='#2563eb'
                    strokeWidth='2'
                  />
                  <path d='M8 2v4M16 2v4' stroke='#2563eb' strokeWidth='2' />
                </svg>
                Inicio: {task.start_date}
              </span>
            )}
            {task.due_date && (
              <span
                className='flex items-center gap-1 text-xs text-green-600 dark:text-green-400'
                aria-label={`Fecha de fin: ${task.due_date}`}>
                <svg
                  width='14'
                  height='14'
                  fill='none'
                  viewBox='0 0 24 24'
                  aria-hidden='true'>
                  <rect
                    x='3'
                    y='4'
                    width='18'
                    height='18'
                    rx='2'
                    stroke='#16a34a'
                    strokeWidth='2'
                  />
                  <path d='M8 2v4M16 2v4' stroke='#16a34a' strokeWidth='2' />
                </svg>
                Fin: {task.due_date}
              </span>
            )}
          </div>
        )}
        {/* Placeholder de fecha y avatar con mejoras de accesibilidad */}
        <div className='flex items-center justify-between mt-1'>
          <span className='flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400'>
            {/* Mostrar fecha real si existe */}
            {task.due_date && (
              <span
                aria-label={`Vencimiento: ${new Date(
                  task.due_date
                ).toLocaleDateString()}`}>
                {new Date(task.due_date).toLocaleDateString()}
              </span>
            )}
          </span>
          <span className='flex items-center'>
            {/* Avatar real si existe, si no placeholder */}
            {task.assigned_to ? (
              <span
                className='w-6 h-6 rounded-full bg-blue-200 border border-white flex items-center justify-center text-xs text-blue-700 font-bold'
                aria-label={`Asignado a: ${task.assigned_to}`}
                title={`Asignado a: ${task.assigned_to}`}>
                {task.assigned_to && typeof task.assigned_to === 'string'
                  ? task.assigned_to[0].toUpperCase()
                  : ''}
              </span>
            ) : (
              <span
                className='w-6 h-6 rounded-full bg-gray-200 border border-white flex items-center justify-center text-xs text-gray-500'
                aria-label='Sin asignar'
                title='Sin asignar'>
                <svg
                  width='16'
                  height='16'
                  fill='none'
                  viewBox='0 0 24 24'
                  aria-hidden='true'>
                  <circle cx='12' cy='8' r='4' stroke='#bbb' strokeWidth='2' />
                  <path
                    d='M6 20v-2a6 6 0 0 1 12 0v2'
                    stroke='#bbb'
                    strokeWidth='2'
                  />
                </svg>
              </span>
            )}
          </span>
        </div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Función de comparación personalizada para evitar re-renderizados innecesarios
    return (
      prevProps.task.id === nextProps.task.id &&
      prevProps.task.title === nextProps.task.title &&
      prevProps.task.status === nextProps.task.status &&
      prevProps.task.grupo === nextProps.task.grupo &&
      prevProps.task.start_date === nextProps.task.start_date &&
      prevProps.task.due_date === nextProps.task.due_date &&
      prevProps.task.assigned_to === nextProps.task.assigned_to &&
      prevProps.highlighted === nextProps.highlighted &&
      prevProps.isDragging === nextProps.isDragging
    );
  }
);

export default KanbanCard;

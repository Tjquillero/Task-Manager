'use client';
import React, { useMemo } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { Task } from '@/types/task';
import KanbanCard from './KanbanCard';

interface KanbanColumnProps {
  columnKey: string;
  columnLabel: string;
  columnColor: string;
  tasks: Task[];
  highlighted: string | null;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

/**
 * Componente para una columna individual del tablero Kanban
 */
const KanbanColumn: React.FC<KanbanColumnProps> = ({
  columnKey,
  columnLabel,
  columnColor,
  tasks,
  highlighted,
  onDelete,
  onEdit,
}) => {
  // Memoizamos el conteo de tareas
  const taskCount = useMemo(() => tasks.length, [tasks]);

  // Memoizamos el mensaje de "Sin tareas"
  const emptyMessage = useMemo(() => {
    return taskCount === 0 ? (
      <div className='text-gray-400 dark:text-gray-500 text-sm text-center py-8'>
        Sin tareas
      </div>
    ) : null;
  }, [taskCount]);

  // Memoizamos las tarjetas de tareas para evitar renders innecesarios
  const memoizedTaskCards = useMemo(() => {
    return tasks.map((task: Task, index: number) => (
      <Draggable key={task.id} draggableId={task.id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}>
            <KanbanCard
              task={task}
              highlighted={highlighted}
              isDragging={snapshot.isDragging}
              columnColors={{ [task.status]: columnColor }}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          </div>
        )}
      </Draggable>
    ));
  }, [tasks, highlighted, columnColor, onDelete, onEdit]);

  return (
    <Droppable droppableId={columnKey}>
      {(provided) => (
        <div
          {...provided.droppableProps}
          ref={provided.innerRef}
          className='flex flex-col rounded-xl min-h-[300px] min-w-[280px] p-0 shadow-md bg-white dark:bg-[#232329]'
          style={{
            background: columnColor || '#e0e0e0',
            transition: 'background 0.3s',
          }}>
          <div
            className='px-4 py-3 text-white font-bold text-lg rounded-t-xl'
            style={{ background: columnColor || '#e0e0e0' }}>
            {columnLabel} / {taskCount}
          </div>
          <div className='flex-1 p-2'>
            {/* Wrapper necesario para Drag and Drop */}
            <div className='space-y-3'>
              {memoizedTaskCards}
              {provided.placeholder}
            </div>
            {emptyMessage}
          </div>
        </div>
      )}
    </Droppable>
  );
};

export default React.memo(KanbanColumn);

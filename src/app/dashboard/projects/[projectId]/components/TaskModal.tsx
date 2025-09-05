'use client';
import React from 'react';
import TaskForm from './TaskForm';
import { Task } from '@/types/task';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit: Task | null;
  onSubmit: (data: {
    title: string;
    description: string | null;
    start_date: string;
    due_date: string;
    status: 'Pendiente' | 'En Progreso' | 'Listo';
    assigned_to: string | null;
    grupo?: string | null;
    area?: number | null;
  }) => void;
}

/**
 * Componente reutilizable para modales de creación y edición de tareas
 */
const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  taskToEdit,
  onSubmit,
}) => {
  if (!isOpen) return null;

  const isEditMode = !!taskToEdit;
  const modalTitle = isEditMode
    ? `Editar tarea: ${taskToEdit.title}`
    : 'Añadir nueva tarea';
  const modalId = isEditMode ? 'edit-modal-title' : 'modal-title';

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40'
      role='dialog'
      aria-modal='true'
      aria-labelledby={modalId}>
      <div className='bg-white dark:bg-[#232329] rounded-xl shadow-2xl p-6 w-full max-w-lg relative'>
        <h3 id={modalId} className='text-lg font-bold mb-4'>
          {modalTitle}
        </h3>
        <button
          className='absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold'
          onClick={onClose}
          aria-label='Cerrar'
          tabIndex={0}>
          ×
        </button>
        <TaskForm
          initialValues={
            taskToEdit
              ? {
                  name: taskToEdit.title,
                  description: taskToEdit.description ?? undefined,
                  start: taskToEdit.start_date ?? '',
                  end: taskToEdit.due_date ?? '',
                  grupo: taskToEdit.grupo ?? '',
                }
              : undefined
          }
          onSubmit={(values) => {
            // Normalizar y validar campos obligatorios
            const title = values.name.trim();
            const start_date = values.start?.trim() || '';
            const due_date = values.end?.trim() || '';
            if (!title || !start_date || !due_date) {
              alert('Por favor, completa todos los campos obligatorios.');
              return;
            }
            onSubmit({
              title,
              description:
                values.description?.trim() === ''
                  ? null
                  : values.description?.trim() || null,
              start_date,
              due_date,
              status: 'Pendiente',
              assigned_to: null,
              grupo: values.grupo ?? null,
              // area property removed because it does not exist in values
            });
            onClose();
          }}
        />
      </div>
    </div>
  );
};

export default TaskModal;

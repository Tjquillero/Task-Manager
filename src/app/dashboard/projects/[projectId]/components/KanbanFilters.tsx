'use client';
import React from 'react';
import { TaskStatus } from '@/types/task';

interface KanbanFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterStatus: 'all' | TaskStatus;
  setFilterStatus: (value: 'all' | TaskStatus) => void;
  filterDate: string;
  setFilterDate: (value: string) => void;
  filterCollaborator: string;
  setFilterCollaborator: (value: string) => void;
}

/**
 * Componente reutilizable para los filtros del tablero Kanban
 */
const KanbanFilters: React.FC<KanbanFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  filterDate,
  setFilterDate,
  filterCollaborator,
  setFilterCollaborator,
}) => {
  // Función para limpiar todos los filtros
  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterDate('');
    setFilterCollaborator('');
  };

  return (
    <div
      className='controls flex flex-col md:flex-row md:items-end mb-6 gap-2 bg-white dark:bg-[#232329] p-4 rounded-lg shadow-sm'
      role='search'
      aria-label='Filtros de tareas'>
      {/* Barra de búsqueda global */}
      <div className='flex flex-col w-full md:w-64'>
        <label
          htmlFor='global-search'
          className='text-sm text-gray-600 dark:text-gray-300 mb-1'>
          Buscar tareas
        </label>
        <input
          type='text'
          id='global-search'
          placeholder='🔍 Buscar tareas...'
          className='search-input border-2 border-gray-200 dark:border-gray-600 rounded px-3 py-2 text-sm w-full bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-gray-100'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label='Buscar tareas por título'
        />
      </div>
      {/* Filtros agrupados */}
      <div className='filter-group flex flex-col sm:flex-row gap-2 w-full md:w-auto'>
        <div className='flex flex-col'>
          <label
            htmlFor='filter-status'
            className='text-sm text-gray-600 dark:text-gray-300 mb-1'>
            Estado
          </label>
          <select
            id='filter-status'
            className='filter-select border border-gray-200 dark:border-gray-600 rounded px-2 py-1 text-sm bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-gray-100 w-full md:w-auto'
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(
                e.target.value as 'all' | 'Pendiente' | 'En Progreso' | 'Listo'
              )
            }
            aria-label='Filtrar por estado'>
            <option value='all'>Todos</option>
            <option value='Pendiente'>Por hacer</option>
            <option value='En Progreso'>En progreso</option>
            <option value='Listo'>Completado</option>
          </select>
        </div>
        <div className='flex flex-col'>
          <label
            htmlFor='filter-date'
            className='text-sm text-gray-600 dark:text-gray-300 mb-1'>
            Fecha
          </label>
          <input
            type='date'
            id='filter-date'
            className='filter-date border border-gray-200 dark:border-gray-600 rounded px-2 py-1 text-sm bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-gray-100 w-full md:w-auto'
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            aria-label='Filtrar por fecha'
          />
        </div>
        <div className='flex items-end'>
          <button
            id='reset-filters'
            className='bg-green-500 hover:bg-green-600 text-white px-4 py-2 min-w-[100px] rounded-lg font-semibold text-sm shadow transition w-full md:w-auto'
            onClick={resetFilters}
            aria-label='Limpiar todos los filtros'>
            Limpiar
          </button>
        </div>
      </div>
      {/* ...sin botón de añadir tarea... */}
    </div>
  );
};

export default KanbanFilters;

import React from 'react';

interface GanttFiltersProps {
  onFilterChange: (filters: {
    estado: 'pendiente' | 'en_progreso' | 'completado' | 'all';
  }) => void;
}

const GanttFilters: React.FC<GanttFiltersProps> = ({ onFilterChange }) => {
  return (
    <div className='flex gap-2'>
      <select
        className='border rounded px-2 py-1'
        onChange={(e) =>
          onFilterChange({
            estado: e.target.value as
              | 'pendiente'
              | 'en_progreso'
              | 'completado'
              | 'all',
          })
        }>
        <option value='all'>Todos</option>
        <option value='pendiente'>Pendiente</option>
        <option value='en_progreso'>En Progreso</option>
        <option value='completado'>Completado</option>
      </select>
      {/* Puedes agregar más filtros aquí */}
    </div>
  );
};

export default GanttFilters;

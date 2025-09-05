import React from 'react';

interface GanttControlsProps {
  viewMode: string;
  onChange: (mode: string) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitToView: () => void;
  onToday: () => void;
}

const GanttControls: React.FC<GanttControlsProps> = ({
  viewMode,
  onChange,
  onZoomIn,
  onZoomOut,
  onFitToView,
  onToday,
}) => {
  return (
    <div className='flex gap-2'>
      <button className='px-2 py-1 border rounded' onClick={onZoomOut}>
        -
      </button>
      <button className='px-2 py-1 border rounded' onClick={onZoomIn}>
        +
      </button>
      <button className='px-2 py-1 border rounded' onClick={onFitToView}>
        Ajustar
      </button>
      <button className='px-2 py-1 border rounded' onClick={onToday}>
        Hoy
      </button>
      <select
        className='border rounded px-2 py-1'
        value={viewMode}
        onChange={(e) => onChange(e.target.value)}>
        <option value='day'>Día</option>
        <option value='week'>Semana</option>
        <option value='month'>Mes</option>
      </select>
    </div>
  );
};

export default GanttControls;

'use client';
import { useState } from 'react';

export default function NewEventModal({
  slotInfo,
  onSave,
  onClose,
}: {
  slotInfo: { start: Date; end: Date };
  onSave: (title: string, startDate: string, endDate: string) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState(() =>
    slotInfo?.start ? new Date(slotInfo.start).toISOString().slice(0, 10) : ''
  );
  const [endDate, setEndDate] = useState(() =>
    slotInfo?.end ? new Date(slotInfo.end).toISOString().slice(0, 10) : ''
  );

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
      <div className='bg-white p-6 rounded-lg w-96'>
        <h2 className='text-xl font-bold mb-4'>Nueva Tarea</h2>
        <input
          type='text'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='Título'
          className='w-full p-2 border rounded mb-4'
          autoFocus
        />
        <div className='flex gap-2 mb-4'>
          <div className='flex-1'>
            <label className='block text-sm mb-1'>Inicio</label>
            <input
              type='date'
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className='w-full p-2 border rounded'
            />
          </div>
          <div className='flex-1'>
            <label className='block text-sm mb-1'>Fin</label>
            <input
              type='date'
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className='w-full p-2 border rounded'
            />
          </div>
        </div>
        <div className='flex justify-end gap-2'>
          <button onClick={onClose} className='px-4 py-2 border rounded'>
            Cancelar
          </button>
          <button
            onClick={() => onSave(title, startDate, endDate)}
            className='bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50'
            disabled={!title.trim() || !startDate || !endDate}>
            Crear
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';
import { TaskGroup } from '@/types/task';

interface TaskFormProps {
  onSubmit: (values: {
    name: string;
    description: string | null;
    start: string;
    end: string;
    grupo: TaskGroup;
    estimated_quantity: number;
    unidad_id: string;
  }) => void;
  initialValues?: {
    name: string;
    start: string;
    end: string;
    grupo: string;
    description?: string;
    estimated_quantity?: number;
    unidad_id?: string;
  };
}

export default function TaskForm({ onSubmit, initialValues }: TaskFormProps) {
  const [loading, setLoading] = useState(false);

  const groups: TaskGroup[] = [
    'Zona Verde',
    'Zona Dura',
    'Zona Playa',
    'Obra Civil',
    'Otros',
  ];
  const [name, setName] = useState(initialValues?.name || '');
  const [description, setDescription] = useState(
    initialValues?.description || ''
  );
  const [grupo, setGrupo] = useState<string>(initialValues?.grupo || '');
  const [start, setStart] = useState(initialValues?.start || '');
  const [end, setEnd] = useState(initialValues?.end || '');
  const [estimatedQuantity, setEstimatedQuantity] = useState(
    initialValues?.estimated_quantity || ''
  );
  const [unidadId, setUnidadId] = useState(initialValues?.unidad_id || '');
  const [unidades, setUnidades] = useState<
    { id: string; nombre: string; abreviatura: string }[]
  >([]);
  useEffect(() => {
    const fetchUnidades = async () => {
      const { data } = await supabase.from('unidades_medida').select('id, nombre, abreviatura');
      if (data) setUnidades(data);
    };
    fetchUnidades();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (
      !name.trim() ||
      !grupo.trim() ||
      !start ||
      !end ||
      !estimatedQuantity ||
      !unidadId
    ) {
      setLoading(false);
      alert('Por favor, completa todos los campos obligatorios.');
      return;
    }
    // Validar que grupo sea un valor válido de TaskGroup
    try {
      if (groups.includes(grupo as TaskGroup)) {
        await onSubmit({
          name,
          description: description || null,
          grupo: grupo as TaskGroup,
          start,
          end,
          estimated_quantity: Number(estimatedQuantity),
          unidad_id: unidadId,
        });
      } else {
        alert('Por favor, selecciona un grupo válido.');
        return;
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <h2 className='text-2xl font-bold mb-6 text-blue-700'>
        {initialValues ? 'Editar Tarea' : 'Crear Nueva Tarea'}
      </h2>
      <div>
        <label className='block font-semibold mb-1'>Título de la Tarea *</label>
        <input
          type='text'
          value={name}
          onChange={(e) => setName(e.target.value)}
          className='w-full border p-2 rounded'
          required
        />
      </div>
      <div>
        <label className='block font-semibold mb-1'>Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className='w-full border p-2 rounded'
          rows={3}
        />
      </div>
      <div>
        <label className='block font-semibold mb-1'>Grupo *</label>
        <select
          value={grupo}
          onChange={(e) => setGrupo(e.target.value)}
          className='w-full border p-2 rounded'
          required>
          <option value=''>Selecciona un grupo</option>
          {groups.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className='block font-semibold mb-1'>Unidad de medida *</label>
        <div className='flex gap-2'>
          <input
            type='number'
            min='0'
            step='any'
            value={estimatedQuantity}
            onChange={(e) => setEstimatedQuantity(e.target.value)}
            className='w-full border p-2 rounded'
            required
            placeholder='Ej: 100'
          />
          <select
            value={unidadId}
            onChange={(e) => setUnidadId(e.target.value)}
            className='border p-2 rounded min-w-[120px]'
            required>
            <option value=''>Selecciona unidad</option>
            {unidades.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nombre} ({u.abreviatura})
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className='flex gap-4'>
        <div className='flex-1'>
          <label className='block font-semibold mb-1'>Fecha de Inicio *</label>
          <input
            type='date'
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className='w-full border p-2 rounded'
            required
          />
        </div>
        <div className='flex-1'>
          <label className='block font-semibold mb-1'>
            Fecha de Finalización *
          </label>
          <input
            type='date'
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className='w-full border p-2 rounded'
            required
          />
        </div>
      </div>
      <div className='text-right mt-4'>
        <button
          type='submit'
          disabled={loading}
          className='bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50 w-full md:w-auto'>
          {initialValues ? 'Actualizar Tarea' : 'Crear Tarea'}
        </button>
      </div>
    </form>
  );
}

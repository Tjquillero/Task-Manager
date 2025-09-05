'use client';
import { useState } from 'react';

export default function TaskForm({ initialValues = {}, onSubmit }: { initialValues?: any; onSubmit: (values: any) => void }) {
  const [form, setForm] = useState({
    name: initialValues.name || '',
    start: initialValues.start || '',
    end: initialValues.end || '',
    grupo: initialValues.grupo || 'Otros',
  });

  return (
    <form
      className="flex flex-col gap-4 p-4"
      onSubmit={e => {
        e.preventDefault();
        onSubmit(form);
      }}
    >
      <label className="font-semibold">Nombre
        <input
          className="border rounded px-3 py-2 w-full mt-1"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          required
        />
      </label>
      <label className="font-semibold">Fecha Inicio
        <input
          type="date"
          className="border rounded px-3 py-2 w-full mt-1"
          value={form.start}
          onChange={e => setForm({ ...form, start: e.target.value })}
          required
        />
      </label>
      <label className="font-semibold">Fecha Fin
        <input
          type="date"
          className="border rounded px-3 py-2 w-full mt-1"
          value={form.end}
          onChange={e => setForm({ ...form, end: e.target.value })}
          required
        />
      </label>
      <label className="font-semibold">Grupo
        <select
          className="border rounded px-3 py-2 w-full mt-1"
          value={form.grupo}
          onChange={e => setForm({ ...form, grupo: e.target.value })}
        >
          <option value="Zona Verde">Zona Verde</option>
          <option value="Zona Dura">Zona Dura</option>
          <option value="Zona Playa">Zona Playa</option>
          <option value="Obra Civil">Obra Civil</option>
          <option value="Otros">Otros</option>
        </select>
      </label>
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded font-semibold shadow mt-2"
      >
        {initialValues && initialValues.name ? 'Actualizar' : 'Crear'} Tarea
      </button>
    </form>
  );
} 
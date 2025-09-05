import React, { useState, useEffect } from 'react';

interface ActivityProgressPanelProps {
  activityId: string;
}

export default function ActivityProgressPanel({
  activityId,
}: ActivityProgressPanelProps) {
  const [fecha, setFecha] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [personal, setPersonal] = useState('');
  const [materiales, setMateriales] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [loading, setLoading] = useState(false);
  const [performance, setPerformance] = useState<{
    esperado: number;
    real: number;
    diferencia: number;
  } | null>(null);
  const [sugerido, setSugerido] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  // Cargar rendimiento real/esperado
  useEffect(() => {
    fetch(`/api/activities/${activityId}/performance`)
      .then((res) => (res.ok ? res.json() : Promise.resolve(null)))
      .then(setPerformance)
      .catch(() => setPerformance(null));
    fetch(`/api/activities/${activityId}/suggested-personnel`)
      .then((res) =>
        res.ok ? res.json() : Promise.resolve({ jornales: null })
      )
      .then((data) => setSugerido(data.jornales))
      .catch(() => setSugerido(null));
  }, [activityId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const res = await fetch(`/api/activities/${activityId}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fecha,
        cantidad_ejecutada: Number(cantidad),
        personal_utilizado: Number(personal),
        materiales_utilizados: materiales,
        observaciones,
      }),
    });
    setLoading(false);
    if (res.ok) {
      setMsg('Avance registrado correctamente');
      setCantidad('');
      setPersonal('');
      setMateriales('');
      setObservaciones('');
    } else {
      const data = await res.json();
      setMsg(data.error || 'Error al registrar avance');
    }
  };

  return (
    <div className='bg-white rounded shadow p-4 mb-4'>
      <h4 className='font-bold mb-2'>Avance y rendimiento de la actividad</h4>
      {performance && (
        <div className='mb-2 text-sm'>
          <div>
            Rendimiento esperado: <b>{performance.esperado ?? 'N/A'}</b>
          </div>
          <div>
            Rendimiento real:{' '}
            <b>
              {typeof performance.real === 'number' && !isNaN(performance.real)
                ? performance.real.toFixed(2)
                : 'N/A'}
            </b>
          </div>
          <div>
            Diferencia:{' '}
            <b
              className={
                typeof performance.diferencia === 'number' &&
                performance.diferencia < 0
                  ? 'text-red-500'
                  : 'text-green-600'
              }>
              {typeof performance.diferencia === 'number' &&
              !isNaN(performance.diferencia)
                ? performance.diferencia.toFixed(2)
                : 'N/A'}
            </b>
          </div>
        </div>
      )}
      {sugerido !== null && (
        <div className='mb-2 text-sm'>
          Personal sugerido: <b>{sugerido}</b>
        </div>
      )}
      <form onSubmit={handleSubmit} className='flex flex-col gap-2 mt-2'>
        <input
          type='date'
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          required
          className='border rounded px-2 py-1'
        />
        <input
          type='number'
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          placeholder='Cantidad ejecutada'
          required
          className='border rounded px-2 py-1'
        />
        <input
          type='number'
          value={personal}
          onChange={(e) => setPersonal(e.target.value)}
          placeholder='Personal utilizado'
          className='border rounded px-2 py-1'
        />
        <input
          type='text'
          value={materiales}
          onChange={(e) => setMateriales(e.target.value)}
          placeholder='Materiales utilizados'
          className='border rounded px-2 py-1'
        />
        <input
          type='text'
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          placeholder='Observaciones'
          className='border rounded px-2 py-1'
        />
        <button
          type='submit'
          disabled={loading}
          className='bg-blue-600 text-white rounded px-3 py-1 mt-2'>
          {loading ? 'Guardando...' : 'Registrar avance'}
        </button>
      </form>
      {msg && <div className='mt-2 text-sm text-center'>{msg}</div>}
    </div>
  );
}

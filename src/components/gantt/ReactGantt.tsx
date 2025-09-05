import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { getGroupColor } from '@/constants/groupColors';
import { GanttTask, TaskGroup } from '@/types/task';

interface ReactGanttProps {
  tasks: GanttTask[];
  groupNames: TaskGroup[];
  onTaskDateChange?: (taskId: string, newStart: string, newEnd: string) => void;
}

function daysBetween(a: Date, b: Date) {
  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const utc1 = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utc2 = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.floor((utc2 - utc1) / MS_PER_DAY);
}

export default function ReactGantt({
  tasks,
  groupNames,
  onTaskDateChange,
}: ReactGanttProps) {
  const [editTask, setEditTask] = useState<GanttTask | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Calcular fecha mínima global
  const allDates = tasks.flatMap((t) => [
    new Date(t.start_date),
    new Date(t.due_date),
  ]);
  let minDateObj = allDates.length
    ? new Date(Math.min(...allDates.map((d) => d.getTime())))
    : new Date();
  let maxDateObj = allDates.length
    ? new Date(Math.max(...allDates.map((d) => d.getTime())))
    : new Date();
  // Si solo hay una tarea, agrega margen de 7 días antes y después
  if (tasks.length === 1) {
    minDateObj = new Date(minDateObj);
    maxDateObj = new Date(maxDateObj);
    minDateObj.setDate(minDateObj.getDate() - 7);
    maxDateObj.setDate(maxDateObj.getDate() + 7);
  }
  // Ajustar el rango: medio día antes y después, pero solo si hay más de 1 día de diferencia
  const diffDays = daysBetween(minDateObj, maxDateObj);
  const compactHalfDay = diffDays > 2 ? 12 * 60 * 60 * 1000 : 0;
  const minDate = new Date(minDateObj.getTime() - compactHalfDay);
  const maxDate = new Date(maxDateObj.getTime() + compactHalfDay);
  const totalDays = daysBetween(minDate, maxDate);

  // Ordenar tareas por grupo (según groupNames) y por fecha
  const orderedTasks = [...tasks].sort((a, b) => {
    const grupoA = a.grupo || 'Sin grupo';
    const grupoB = b.grupo || 'Sin grupo';
    const idxA = groupNames.indexOf(grupoA);
    const idxB = groupNames.indexOf(grupoB);
    if (idxA !== idxB) return idxA - idxB;
    return new Date(a.start_date).getTime() - new Date(b.start_date).getTime();
  });

  // Construir data para el Gantt: solo tareas, sin headers de grupo
  interface GanttTaskWithEstado extends GanttTask {
    estado?: 'pendiente' | 'en_progreso' | 'completado';
  }

  const data: (GanttTaskWithEstado & {
    name: string;
    grupo: TaskGroup;
    barColor: string;
    offset: number;
    duration: number;
  })[] = orderedTasks.map((task) => {
    const start = new Date(task.start_date + 'T00:00:00Z');
    const end = new Date(task.due_date + 'T00:00:00Z');
    const grupo = task.grupo || ('Sin grupo' as TaskGroup);

    const baseOffset = daysBetween(minDate, start);
    let duration = daysBetween(start, end) + 1;
    let offset = baseOffset;

    // Para tareas de un solo día, ajustamos la duración y el offset para que sean visibles.
    if (duration <= 1) {
      offset = baseOffset + 0.15; // Centrar la barra
      duration = 0.7; // Ancho fijo para la barra
    }

    return {
      ...task,
      name: task.text,
      grupo,
      barColor: getGroupColor(grupo, groupNames),
      offset: offset,
      duration: duration,
      estado:
        'estado' in task &&
        typeof (task as GanttTaskWithEstado).estado === 'string'
          ? (task as GanttTaskWithEstado).estado
          : 'pendiente',
    };
  });

  // Tooltip personalizado
  interface TooltipProps {
    active?: boolean;
    payload?: Array<{
      payload: GanttTask & {
        name: string;
        grupo: TaskGroup;
        barColor: string;
        offset: number;
        duration: number;
        estado?: 'pendiente' | 'en_progreso' | 'completado';
      };
    }>;
  }

  const CustomTooltip = ({ active, payload }: TooltipProps) => {
    if (active && payload && payload.length) {
      const task = payload[0].payload;
      return (
        <div className='p-2 bg-white border border-gray-300 rounded shadow text-xs'>
          <div className='font-bold text-gray-800'>{task.text}</div>
          {task.grupo && (
            <div className='text-gray-700'>Grupo: {task.grupo}</div>
          )}
          {task.estado && (
            <div className='text-gray-700'>Estado: {task.estado}</div>
          )}
          <div className='text-gray-700'>Inicio: {task.start_date}</div>
          <div className='text-gray-700'>Fin: {task.due_date}</div>
        </div>
      );
    }
    return null;
  };

  // Centrado visual absoluto
  return (
    <div
      style={{
        width: '100%',
        minHeight: 400,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 0',
      }}>
      <div style={{ width: 650, maxWidth: '100%' }}>
        <div style={{ marginLeft: '-30px' }}>
          <div style={{ paddingLeft: 40 }}>
            <ResponsiveContainer width='100%' height={400}>
              <BarChart
                layout='vertical'
                data={data}
                margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                barCategoryGap={40}
                style={{ paddingLeft: 24 }}>
                <XAxis
                  type='number'
                  domain={[0, totalDays]}
                  tickFormatter={(day) => {
                    // Sumar días reales al minDate
                    const d = new Date(minDate.getTime());
                    d.setDate(d.getDate() + day);
                    return d.toLocaleDateString();
                  }}
                  tick={{ fontSize: 12 }}
                  interval={0}
                />
                <YAxis
                  type='category'
                  dataKey='name'
                  width={120}
                  tickMargin={8}
                  tick={{ fontSize: 15, fill: '#444' }}
                />
                <Tooltip content={<CustomTooltip />} />
                {/* Barra invisible para offset */}
                <Bar
                  dataKey='offset'
                  stackId='a'
                  fill='transparent'
                  isAnimationActive={false}
                />
                {/* Barra visible para duración */}
                <Bar
                  dataKey='duration'
                  stackId='a'
                  barSize={24}
                  fill='#7F3FF7'
                  isAnimationActive={false}
                  radius={[16, 16, 16, 16]}>
                  {data.map((entry, idx) => (
                    <Cell
                      key={entry.id}
                      fill={entry.barColor}
                      cursor='pointer'
                      onClick={() => {
                        setEditTask(data[idx]);
                        setStartDate(data[idx].start_date);
                        setEndDate(data[idx].due_date);
                      }}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      {/* Modal de edición de fechas */}
      {editTask && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40'>
          <div className='bg-white rounded-xl shadow-2xl p-6 w-full max-w-xs relative'>
            <button
              className='absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold'
              onClick={() => setEditTask(null)}
              aria-label='Cerrar'>
              ×
            </button>
            <h2 className='text-lg font-bold mb-4'>Editar Fechas</h2>
            <div className='flex flex-col gap-3'>
              <label className='text-sm font-semibold'>
                Inicio:
                <input
                  type='date'
                  className='border rounded px-2 py-1 w-full mt-1'
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>
              <label className='text-sm font-semibold'>
                Fin:
                <input
                  type='date'
                  className='border rounded px-2 py-1 w-full mt-1'
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>
              <button
                className='mt-2 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700'
                onClick={() => {
                  if (onTaskDateChange && startDate && endDate && editTask) {
                    onTaskDateChange(editTask.id, startDate, endDate);
                  }
                  setEditTask(null);
                }}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Comentario: Si quieres overlays visuales de headers de grupo, agrégalos fuera del gráfico con CSS absoluto o un componente externo. */}
    </div>
  );
}

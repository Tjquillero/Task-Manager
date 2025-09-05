'use client';
import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Avatar, Card, Spin, Empty } from 'antd';
import supabase from '@/lib/supabase/client';
import { useErrorHandler } from '@/hooks/useErrorHandler';

interface WorkloadData {
  user_id: string;
  full_name: string;
  task_count: number;
  avatar_url?: string;
  email?: string;
}

/**
 * Componente para visualizar la carga de trabajo de los recursos
 * Muestra un gráfico de barras con la cantidad de tareas asignadas a cada usuario
 */
export default function WorkloadView({ projectId }: { projectId: string }) {
  const [data, setData] = useState<WorkloadData[]>([]);
  const [loading, setLoading] = useState(true);
  const { executeWithErrorHandling } = useErrorHandler();

  useEffect(() => {
    const fetchWorkload = async () => {
      setLoading(true);

      try {
        // Intentar usar la función RPC si existe
        const { data: rpcData, error: rpcError } = await supabase.rpc(
          'calculate_workload',
          { project_id: projectId }
        );

        if (!rpcError && rpcData) {
          setData(rpcData);
          setLoading(false);
          return;
        }

        // Fallback: Consulta manual si la función RPC no existe
        await executeWithErrorHandling(async () => {
          // Obtener todas las asignaciones de tareas para este proyecto
          // Obtener todas las asignaciones de tareas para este proyecto (join manual)
          const { data: assignments } = await supabase
            .from('task_assignments')
            .select('user_id, task_id')
            .in(
              'task_id',
              (
                await supabase
                  .from('tasks')
                  .select('id')
                  .eq('project_id', projectId)
              ).data?.map((t: any) => t.id) || []
            );

          if (!assignments || assignments.length === 0) {
            setData([]);
            return true;
          }

          // Contar tareas por usuario
          const userCounts: Record<string, number> = {};
          assignments.forEach((assignment: any) => {
            if (assignment.tasks && assignment.user_id) {
              userCounts[assignment.user_id] =
                (userCounts[assignment.user_id] || 0) + 1;
            }
          });

          // Obtener información de usuarios
          const { data: users } = await supabase
            .from('profiles')
            .select('id, full_name, email, avatar_url')
            .in('id', Object.keys(userCounts));

          if (!users) {
            setData([]);
            return true;
          }

          // Combinar datos
          const workloadData = users.map((user: any) => ({
            user_id: user.id,
            full_name: user.full_name || user.email || 'Usuario',
            email: user.email,
            avatar_url: user.avatar_url,
            task_count: userCounts[user.id] || 0,
          }));

          // Ordenar por cantidad de tareas (descendente)
          workloadData.sort((a, b) => b.task_count - a.task_count);

          setData(workloadData);
          return true;
        });
      } catch (error) {
        console.error('Error al cargar datos de carga de trabajo:', error);
      } finally {
        setLoading(false);
      }
    };

    if (projectId) {
      fetchWorkload();
    }
  }, [projectId, executeWithErrorHandling]);

  if (loading) {
    return (
      <div className='flex justify-center items-center p-8'>
        <Spin tip='Cargando datos de carga de trabajo...'>
          <div className='h-20 w-full' />
        </Spin>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className='bg-white p-4 rounded-lg shadow'>
        <h3 className='font-bold mb-4'>Distribución de Carga de Trabajo</h3>
        <Empty description='No hay datos de asignación disponibles' />
      </Card>
    );
  }

  return (
    <Card className='bg-white p-4 rounded-lg shadow'>
      <h3 className='font-bold mb-4'>Distribución de Carga de Trabajo</h3>
      <div className='h-64'>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <XAxis dataKey='full_name' tick={{ fontSize: 12 }} />
            <YAxis
              label={{
                value: 'Tareas',
                angle: -90,
                position: 'insideLeft',
              }}
            />
            <Tooltip
              formatter={(value) => [`${value} tareas`, 'Cantidad']}
              labelFormatter={(label) => `Usuario: ${label}`}
            />
            <Bar
              dataKey='task_count'
              fill='#5c6bc0'
              name='Tareas asignadas'
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className='mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {data.map((user) => (
          <div
            key={user.user_id}
            className='flex items-center p-2 border rounded'>
            <Avatar src={user.avatar_url} className='mr-3'>
              {user.full_name?.[0]}
            </Avatar>
            <div>
              <p className='font-medium'>{user.full_name}</p>
              <p className='text-sm text-gray-600'>
                {user.task_count} {user.task_count === 1 ? 'tarea' : 'tareas'}{' '}
                asignadas
              </p>
              {user.email && (
                <p className='text-xs text-gray-500'>{user.email}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

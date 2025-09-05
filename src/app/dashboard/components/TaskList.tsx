// src/components/TaskList.tsx
'use client';
import { useState, useCallback } from 'react';
import supabase from '@/lib/supabase/client';
import { useTasksSWR } from '@/lib/supabase/tasks';
import { Table, Modal, Descriptions } from 'antd';
import TaskPerformance from '@/components/resource/TaskPerformance';

type Task = {
  id: string;
  title: string;
  project_id: string;
  performance_ratio?: number | null;
  area?: { performance_unit?: string } | null;
};

interface TaskListProps {
  projectId: string;
}

export default function TaskList({ projectId }: TaskListProps) {
  const { data: tasks, isLoading: loading, error } = useTasksSWR(projectId);
  const [newTask, setNewTask] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const addTask = async () => {
    if (!newTask.trim()) return;
    // Obtener el usuario autenticado
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      alert('No se pudo obtener el usuario autenticado.');
      return;
    }
    const newTaskObj = {
      title: newTask,
      project_id: projectId,
      created_by: user.id, // <-- campo obligatorio
    };
    console.log('Insertando tarea desde TaskList:', newTaskObj);
    const { error: insertError } = await supabase
      .from('tasks')
      .insert([newTaskObj]);
    if (!insertError) {
      setNewTask('');
      // SWR revalidará automáticamente
    } else {
      console.error(
        'Error al agregar tarea:',
        insertError,
        JSON.stringify(insertError),
        insertError?.message,
        insertError?.details
      );
      alert(
        'Error al agregar tarea: ' +
          (insertError.message || JSON.stringify(insertError))
      );
    }
  };

  if (loading) {
    return (
      <div className='space-y-4 mt-6'>
        {[1, 2, 3].map((i) => (
          <div key={i} className='bg-white rounded-lg shadow p-4 animate-pulse'>
            <div className='h-4 w-1/2 bg-gray-200 rounded mb-2' />
            <div className='h-3 w-1/3 bg-gray-100 rounded' />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className='p-4 text-red-600'>
        <h2 className='text-xl font-bold'>Error</h2>
        <p>{error instanceof Error ? error.message : String(error)}</p>
      </div>
    );
  }

  const columns = [
    {
      title: 'Tarea',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Cumplimiento',
      dataIndex: 'performance_ratio',
      key: 'performance',
      render: (ratio: number | null, record: Task) => (
        <TaskPerformance
          performance={ratio}
          unit={record.area?.performance_unit}
        />
      ),
    },
  ];

  return (
    <div className='mt-6'>
      <div className='flex gap-2 mb-4'>
        <input
          type='text'
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder='Nueva tarea'
          className='flex-1 border p-2 rounded'
        />
        <button
          onClick={addTask}
          className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700'>
          Agregar
        </button>
      </div>
      <Table
        columns={columns}
        dataSource={tasks}
        rowKey='id'
        pagination={false}
        size='middle'
        locale={{ emptyText: 'No hay tareas registradas' }}
        onRow={(record) => ({
          onClick: () => {
            setSelectedTask(record);
            setModalVisible(true);
          },
          style: { cursor: 'pointer' },
        })}
      />
      <Modal
        open={modalVisible}
        title={selectedTask?.title || 'Detalle de Tarea'}
        onCancel={() => setModalVisible(false)}
        footer={null}>
        {selectedTask && (
          <Descriptions column={1} bordered size='small'>
            <Descriptions.Item label='Título'>
              {selectedTask.title}
            </Descriptions.Item>
            <Descriptions.Item label='Rendimiento'>
              <TaskPerformance
                performance={selectedTask.performance_ratio}
                unit={selectedTask.area?.performance_unit}
              />
            </Descriptions.Item>
            {/* Puedes agregar más campos aquí según tu modelo de tarea */}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}

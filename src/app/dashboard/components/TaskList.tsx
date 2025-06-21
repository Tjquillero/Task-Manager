// src/components/TaskList.tsx
'use client';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';

type Task = {
  id: string;
  title: string;
  project_id: string;
};

interface TaskListProps {
  projectId: string;
}

export default function TaskList({ projectId }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId);

    if (!error && data) setTasks(data);
  };

  const addTask = async () => {
    if (!newTask.trim()) return;

    const { error } = await supabase.from('tasks').insert([
      {
        title: newTask,
        project_id: projectId,
      },
    ]);

    if (!error) {
      setNewTask('');
      fetchTasks();
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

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
      <ul>
        {tasks.map((task) => (
          <li key={task.id} className='border-b py-2'>
            {task.title}
          </li>
        ))}
      </ul>
    </div>
  );
}

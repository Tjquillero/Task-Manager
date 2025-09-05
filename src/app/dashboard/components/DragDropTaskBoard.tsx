import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';

interface Task {
  id: string;
  title: string;
  project_id: string;
  order: number;
}

export default function DragDropTaskBoard({
  projectId,
}: {
  projectId: string;
}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const fetchTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('order', { ascending: true });
    if (!error && data) setTasks(data);
    setLoading(false);
  };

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
    // Calcular el siguiente valor de orden
    const maxOrder =
      tasks.length > 0 ? Math.max(...tasks.map((t) => t.order ?? 0)) : 0;
    const newTaskObj = {
      title: newTask,
      project_id: projectId,
      order: maxOrder + 1,
      created_by: user.id, // <-- campo obligatorio
    };
    console.log('Insertando tarea desde DragDropTaskBoard:', newTaskObj);
    const { error } = await supabase.from('tasks').insert([newTaskObj]);
    if (!error) {
      setNewTask('');
      fetchTasks();
    } else {
      console.error(
        'Error al agregar tarea:',
        error,
        JSON.stringify(error),
        error?.message,
        error?.details
      );
      alert(
        'Error al agregar tarea: ' + (error.message || JSON.stringify(error))
      );
    }
  };

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const reordered = Array.from(tasks);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);
    // Actualizar el campo 'order' en Supabase para cada tarea
    setTasks(reordered);
    // Persistir el nuevo orden en Supabase
    await Promise.all(
      reordered.map((task, idx) =>
        supabase.from('tasks').update({ order: idx }).eq('id', task.id)
      )
    );
    // Opcional: volver a cargar tareas para asegurar consistencia
    // await fetchTasks();
  };

  return (
    <div className='max-w-md mx-auto'>
      <h2 className='text-lg font-bold mb-4 text-gray-700'>
        Tareas (Drag & Drop)
      </h2>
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
      {loading ? (
        <div className='text-gray-400 text-center'>Cargando tareas...</div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId='taskList'>
            {(provided) => (
              <ul
                {...provided.droppableProps}
                ref={provided.innerRef}
                className='bg-white rounded shadow p-4 space-y-2 min-h-[120px]'>
                {tasks.map((task, index) => (
                  <Draggable key={task.id} draggableId={task.id} index={index}>
                    {(provided, snapshot) => (
                      <li
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`p-2 rounded border bg-blue-50 ${
                          snapshot.isDragging ? 'bg-blue-200' : ''
                        }`}>
                        {task.title}
                      </li>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </ul>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
}

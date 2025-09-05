// src/components/resource/ResourceAllocation.tsx
'use client';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';
import { User, TaskAssignment } from '@/types/task';

interface ResourceAllocationProps {
  taskId: string;
}

export default function ResourceAllocation({ taskId }: ResourceAllocationProps) {
  const [assigned, setAssigned] = useState<string[]>([]);
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar usuarios reales desde Supabase
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      // Intenta leer de 'profiles', si no existe, usa 'users'
      let { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, avatar_url');
      if (error || !data) {
        // Fallback a 'users' si no existe 'profiles'
        const fallback = await supabase.from('users').select('id, email');
        data =
          fallback.data?.map((u: any) => ({
            id: u.id,
            full_name: u.email,
            role: '',
            avatar_url: '',
          })) || [];
      }
      setTeamMembers(
        data.map((u: any) => ({
          id: u.id,
          name: u.full_name || u.email || 'Sin nombre',
          role: u.role || '',
          avatar: u.avatar_url
            ? u.avatar_url[0]
            : u.full_name
            ? u.full_name[0]
            : 'U',
        }))
      );
      setLoading(false);
    };
    fetchUsers();
  }, []);

  // Leer usuarios asignados al cargar la tarea
  useEffect(() => {
    const fetchAssigned = async () => {
      if (!taskId) return;
      const { data } = await supabase
        .from('task_assignments')
        .select('user_id')
        .eq('task_id', taskId);
      setAssigned(data?.map((a: any) => a.user_id) || []);
    };
    fetchAssigned();
  }, [taskId]);

  // Guardar asignaciones en la base de datos
  const handleAssign = async (values: string[]) => {
    // Agregar nuevos
    const toAdd = values.filter((id) => !assigned.includes(id));
    for (const userId of toAdd) {
      await supabase
        .from('task_assignments')
        .insert({ task_id: taskId, user_id: userId });
    }
    // Eliminar desasignados
    const toRemove = assigned.filter((id) => !values.includes(id));
    for (const userId of toRemove) {
      await supabase
        .from('task_assignments')
        .delete()
        .eq('task_id', taskId)
        .eq('user_id', userId);
    }
    setAssigned(values);
  };

  return (
    <div className='space-y-2'>
      {loading ? (
        <div className='text-gray-400'>Cargando usuarios...</div>
      ) : (
        <>
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2'>
            {teamMembers.map((member) => (
              <label
                key={member.id}
                className='flex items-center gap-3 p-2 rounded-lg border border-gray-200 hover:bg-blue-50 cursor-pointer transition'>
                <input
                  type='checkbox'
                  checked={assigned.includes(member.id)}
                  onChange={(e) => {
                    const newAssigned = e.target.checked
                      ? [...assigned, member.id]
                      : assigned.filter((id) => id !== member.id);
                    handleAssign(newAssigned);
                  }}
                  className='accent-blue-600 w-4 h-4'
                />
                {member.avatar &&
                member.avatar.length > 1 &&
                member.avatar.startsWith('http') ? (
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className='w-8 h-8 rounded-full object-cover border'
                  />
                ) : (
                  <span className='w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-lg'>
                    {member.avatar?.[0]?.toUpperCase() ||
                      member.name[0]?.toUpperCase() ||
                      'U'}
                  </span>
                )}
                <div className='flex flex-col'>
                  <span className='font-medium text-gray-800'>
                    {member.name}
                  </span>
                  {member.role && (
                    <span className='text-xs text-gray-500'>{member.role}</span>
                  )}
                </div>
              </label>
            ))}
          </div>

          {assigned.length > 0 && (
            <div className='flex flex-wrap gap-2 mt-3'>
              {assigned.map((userId) => {
                const user = teamMembers.find((u) => u.id === userId);
                return (
                  <span
                    key={userId}
                    className='inline-flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm shadow-sm'>
                    {user?.avatar &&
                    user.avatar.length > 1 &&
                    user.avatar.startsWith('http') ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className='w-6 h-6 rounded-full object-cover mr-2'
                      />
                    ) : (
                      <span className='w-6 h-6 rounded-full bg-blue-300 flex items-center justify-center text-blue-800 font-bold mr-2'>
                        {user?.avatar?.[0]?.toUpperCase() ||
                          user?.name?.[0]?.toUpperCase() ||
                          'U'}
                      </span>
                    )}
                    {user?.name}
                    <button
                      className='ml-2 text-red-500 hover:text-red-700 font-bold'
                      onClick={() =>
                        handleAssign(assigned.filter((id) => id !== userId))
                      }
                      type='button'
                      title='Quitar asignación'>
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

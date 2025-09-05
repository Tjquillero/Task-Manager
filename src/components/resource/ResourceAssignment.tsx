'use client';
import { useState, useEffect } from 'react';
import { Avatar, Select, Tag, Tooltip } from 'antd';
import supabase from '@/lib/supabase/client';

interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  type?: 'personal' | 'material'; // Puede no existir
}

/**
 * Componente mejorado para asignación de recursos a tareas
 * Utiliza Ant Design para una mejor experiencia de usuario
 */
export default function ResourceAssignment({ taskId }: { taskId: string }) {
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [assigned, setAssigned] = useState<string[]>([]); // personal
  const [assignedMaterials, setAssignedMaterials] = useState<string[]>([]); // materiales
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Obtener todos los usuarios del equipo
        const { data: users, error: usersError } = await supabase
          .from('profiles')
          .select('id, email, full_name, avatar_url, type');

        if (usersError) {
          console.error('Error al cargar usuarios:', usersError);
          setTeamMembers([]);
        } else {
          setTeamMembers(users || []);
        }

        // Obtener asignaciones actuales para esta tarea (personal)
        const { data: assignments, error: assignmentsError } = await supabase
          .from('task_assignments')
          .select('user_id')
          .eq('task_id', taskId);

        if (assignmentsError) {
          setAssigned([]);
        } else {
          setAssigned(assignments?.map((a) => a.user_id) || []);
        }

        // Obtener asignaciones actuales de materiales para esta tarea
        const { data: matAssignments, error: matAssignmentsError } =
          await supabase
            .from('task_resources')
            .select('material_id')
            .eq('task_id', taskId);

        if (matAssignmentsError) {
          setAssignedMaterials([]);
        } else {
          setAssignedMaterials(matAssignments?.map((a) => a.material_id) || []);
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
        setTeamMembers([]);
        setAssigned([]);
        setAssignedMaterials([]);
      } finally {
        setLoading(false);
      }
    };

    if (taskId) {
      fetchData();
    }
  }, [taskId]);

  const handleAssign = async (userIds: string[]) => {
    if (!taskId) return;
    setLoading(true);
    try {
      // Eliminar asignaciones existentes
      const { error: deleteError } = await supabase
        .from('task_assignments')
        .delete()
        .eq('task_id', taskId);
      if (deleteError) {
        console.error('Error al eliminar asignaciones:', deleteError);
        return;
      }
      if (userIds.length > 0) {
        // Agregar nuevas asignaciones
        const newAssignments = userIds.map((userId) => ({
          task_id: taskId,
          user_id: userId,
        }));
        const { error: insertError } = await supabase
          .from('task_assignments')
          .insert(newAssignments);
        if (insertError) {
          console.error('Error al insertar asignaciones:', insertError);
          return;
        }
      }
      setAssigned(userIds);
    } catch (error) {
      console.error('Error al actualizar asignaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  // Asignar materiales a la tarea
  const handleAssignMaterials = async (materialIds: string[]) => {
    if (!taskId) return;
    setLoading(true);
    try {
      // Eliminar asignaciones existentes de materiales
      const { error: deleteError } = await supabase
        .from('task_resources')
        .delete()
        .eq('task_id', taskId);
      if (deleteError) {
        console.error(
          'Error al eliminar asignaciones de materiales:',
          deleteError
        );
        return;
      }
      if (materialIds.length > 0) {
        // Agregar nuevas asignaciones
        const newAssignments = materialIds.map((materialId) => ({
          task_id: taskId,
          material_id: materialId,
        }));
        const { error: insertError } = await supabase
          .from('task_resources')
          .insert(newAssignments);
        if (insertError) {
          console.error(
            'Error al insertar asignaciones de materiales:',
            insertError
          );
          return;
        }
      }
      setAssignedMaterials(materialIds);
    } catch (error) {
      console.error('Error al actualizar asignaciones de materiales:', error);
    } finally {
      setLoading(false);
    }
  };

  // Separar recursos personales y materiales
  const personalResources = teamMembers.filter(
    (m: any) => !('type' in m) || m.type === 'personal' || m.type === undefined
  );
  const materialResources = teamMembers.filter(
    (m: any) => m.type === 'material'
  );

  return (
    <div className='space-y-4'>
      <div>
        <h4 className='font-semibold mb-2'>Asignar Personal</h4>
        <Select
          mode='multiple'
          placeholder='Asignar personal'
          style={{ width: '100%' }}
          onChange={handleAssign}
          value={assigned}
          loading={loading}
          optionLabelProp='label'
          className='mb-2'>
          {personalResources.map((member) => (
            <Select.Option
              key={member.id}
              value={member.id}
              label={member.full_name || member.email}>
              <div className='flex items-center'>
                <Avatar size='small' src={member.avatar_url} className='mr-2'>
                  {(member.full_name || member.email)?.[0]?.toUpperCase() ||
                    'U'}
                </Avatar>
                <span>{member.full_name || member.email}</span>
                <Tag className='ml-2' color='blue'>
                  {member.email}
                </Tag>
              </div>
            </Select.Option>
          ))}
        </Select>
      </div>
      <div>
        <h4 className='font-semibold mb-2'>Asignar Materiales</h4>
        <Select
          mode='multiple'
          placeholder='Asignar materiales'
          style={{ width: '100%' }}
          onChange={handleAssignMaterials}
          value={assignedMaterials}
          loading={loading}
          optionLabelProp='label'
          className='mb-2'
          disabled={materialResources.length === 0}>
          {materialResources.map((material) => (
            <Select.Option
              key={material.id}
              value={material.id}
              label={material.full_name || material.email}>
              <div className='flex items-center'>
                <Avatar size='small' src={material.avatar_url} className='mr-2'>
                  {(material.full_name || material.email)?.[0]?.toUpperCase() ||
                    'M'}
                </Avatar>
                <span>{material.full_name || material.email}</span>
                <Tag className='ml-2' color='purple'>
                  Material
                </Tag>
              </div>
            </Select.Option>
          ))}
        </Select>
      </div>
      <div className='flex flex-wrap gap-2 mt-2'>
        {/* Personal asignado */}
        {assigned.map((userId) => {
          const user = teamMembers.find((u) => u.id === userId);
          if (!user) return null;
          return (
            <Tooltip key={userId} title={user.email}>
              <Tag
                closable
                onClose={() =>
                  handleAssign(assigned.filter((id) => id !== userId))
                }
                className='flex items-center px-2 py-1'>
                <Avatar size='small' src={user.avatar_url} className='mr-1'>
                  {(user.full_name || user.email)?.[0]?.toUpperCase() || 'U'}
                </Avatar>
                <span className='ml-1'>{user.full_name || user.email}</span>
              </Tag>
            </Tooltip>
          );
        })}
        {/* Materiales asignados */}
        {assignedMaterials.map((materialId) => {
          const material = teamMembers.find((u) => u.id === materialId);
          if (!material) return null;
          return (
            <Tooltip key={materialId} title={material.email}>
              <Tag
                closable
                onClose={() =>
                  handleAssignMaterials(
                    assignedMaterials.filter((id) => id !== materialId)
                  )
                }
                color='purple'
                className='flex items-center px-2 py-1'>
                <Avatar size='small' src={material.avatar_url} className='mr-1'>
                  {(material.full_name || material.email)?.[0]?.toUpperCase() ||
                    'M'}
                </Avatar>
                <span className='ml-1'>
                  {material.full_name || material.email}
                </span>
                <span className='ml-2'>Material</span>
              </Tag>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}

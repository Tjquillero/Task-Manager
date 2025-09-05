'use client';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';
import toast from 'react-hot-toast';

interface UserOption {
  value: string;
  label: string;
}

export default function UserSelect({
  projectId,
  onSelect,
  selectedUserId,
}: {
  projectId: string;
  onSelect: (userId: string | null) => void;
  selectedUserId?: string | null;
}) {
  const [members, setMembers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string>(selectedUserId || '');

  useEffect(() => {
    const fetchProjectMembers = async () => {
      setLoading(true);
      try {
        // Obtener el usuario actual autenticado
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          console.error('Error getting current user:', userError);
          setMembers([]);
          return;
        }

        // Por ahora, solo mostrar el usuario actual para evitar problemas con project_members
        // En el futuro, esto se puede expandir para mostrar todos los usuarios del proyecto
        const memberOptions: UserOption[] = [
          {
            value: user.id,
            label: user.email || `Usuario ${user.id.substring(0, 8)}...`,
          },
        ];

        setMembers(memberOptions);
      } catch (error) {
        console.error('Error fetching project members:', error);
        toast.error('Error al cargar miembros del proyecto');
        setMembers([]);
      } finally {
        setLoading(false);
      }
    };

    if (projectId) {
      fetchProjectMembers();
    }
  }, [projectId]);

  useEffect(() => {
    setSelected(selectedUserId || '');
  }, [selectedUserId]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelected(value);
    onSelect(value === '' ? null : value);
  };

  return (
    <select
      value={selected}
      onChange={handleChange}
      className='border p-2 rounded w-full bg-gray-50 focus:bg-white focus:border-blue-400 outline-none transition'
      disabled={loading}>
      <option value=''>Sin asignar</option>
      {loading ? (
        <option disabled>Cargando miembros...</option>
      ) : members.length > 0 ? (
        members.map((member) => (
          <option key={member.value} value={member.value}>
            {member.label}
          </option>
        ))
      ) : (
        <option disabled>No hay miembros disponibles</option>
      )}
    </select>
  );
}

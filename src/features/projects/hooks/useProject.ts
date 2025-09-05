import useSWR from 'swr';
import supabase from '@/lib/supabase/client';

const fetchProject = async (projectId: string) => {
  const { data, error } = await supabase
    .from('proyectos')
    .select('nombre, descripcion')
    .eq('id', projectId)
    .single();
  if (error) throw error;
  return data;
};

export function useProject(projectId: string) {
  const { data, error, isLoading } = useSWR(
    projectId ? `project-${projectId}` : null,
    () => fetchProject(projectId)
  );

  return {
    project: data,
    error,
    isLoading,
  };
}

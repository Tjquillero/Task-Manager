import { useEffect, useState } from 'react';
import supabase from '@/lib/supabase/client';

export type UserProject = {
  project_id: string;
  project_name: string;
  project_description: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
  user_role: string;
  is_owner: boolean;
  can_edit: boolean;
};

export function useUserProjects() {
  const [projects, setProjects] = useState<UserProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    supabase
      .from('user_projects')
      .select('*')
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          setError(error.message);
          setProjects([]);
        } else {
          setProjects(data || []);
        }
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return { projects, loading, error };
}

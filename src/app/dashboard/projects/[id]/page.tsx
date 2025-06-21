// src/app/dashboard/projects/[id]/page.tsx
'use client';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import supabase from '@/lib/supabase/client';

type Project = {
  id: string;
  name: string;
  created_at: string;
  user_id: string;
};

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

      if (!error) setProject(data);
    };
    fetchProject();
  }, [id]);

  return (
    <div className='p-8'>
      {project && (
        <>
          <h1 className='text-2xl font-bold'>{project.name}</h1>
          <p>Creado: {new Date(project.created_at).toLocaleDateString()}</p>
        </>
      )}
    </div>
  );
}

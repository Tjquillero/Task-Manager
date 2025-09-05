import supabase from './client';
import { getSupabaseErrorMessage } from './errorHandler';

// Define project-related types
export type Project = {
  id: string;
  usuario_id: string;
  nombre: string;
  descripcion: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  creado_en: string;
  actualizado_en: string;
};

export type NewProjectData = {
  id: string;
  usuario_id: string;
  nombre: string;
  descripcion: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  creado_en: string;
  actualizado_en: string;
};

// Function to fetch user projects
export async function fetchUserProjects(): Promise<Project[]> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error('Error de autenticación:', authError);
    throw new Error('No hay sesión activa');
  }

  const { data, error } = await supabase
    .from('proyectos')
    .select('*')
    .order('creado_en', { ascending: false });

  if (error) {
    console.error('Error al obtener proyectos:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudieron obtener los proyectos')
    );
  }

  return data as Project[];
}

// Function to create a new project
export async function createProject(
  projectName: string,
  projectDescription: string | null
): Promise<NewProjectData> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error('Error de autenticación:', authError);
    throw new Error('No hay sesión activa');
  }

  const { data, error } = await supabase
    .from('proyectos')
    .insert({
      nombre: projectName.trim(),
      descripcion: projectDescription,
      usuario_id: user.id,
      fecha_inicio: new Date().toISOString(),
      fecha_fin: null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error al crear proyecto:', error);
    throw new Error(
      getSupabaseErrorMessage(error, 'No se pudo crear el proyecto')
    );
  }

  return data as NewProjectData;
}
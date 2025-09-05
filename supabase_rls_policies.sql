-- Políticas RLS para la tabla tasks
-- Ejecuta estas consultas en el SQL Editor de Supabase

-- 1. Habilitar RLS en la tabla tasks (si no está habilitado)
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- 2. Política para permitir que los usuarios vean las tareas de sus proyectos
CREATE POLICY "Usuarios pueden ver tareas de sus proyectos"
ON public.tasks
FOR SELECT
USING (
  -- El usuario es el creador de la tarea
  auth.uid() = created_by
  OR
  -- El usuario es el propietario del proyecto
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  )
  OR
  -- El usuario está asignado a la tarea
  auth.uid() = assigned_to
  OR
  -- El usuario es colaborador del proyecto (si tienes tabla project_collaborators)
  EXISTS (
    SELECT 1 FROM public.project_collaborators
    WHERE project_collaborators.project_id = tasks.project_id
    AND project_collaborators.user_id = auth.uid()
  )
);

-- 3. Política para permitir que los usuarios creen tareas en sus proyectos
CREATE POLICY "Usuarios pueden crear tareas en sus proyectos"
ON public.tasks
FOR INSERT
WITH CHECK (
  -- El usuario debe ser el propietario del proyecto
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  )
  AND
  -- El usuario debe ser el creador de la tarea
  auth.uid() = created_by
);

-- 4. Política para permitir que los usuarios actualicen sus tareas
CREATE POLICY "Usuarios pueden actualizar tareas de sus proyectos"
ON public.tasks
FOR UPDATE
USING (
  -- El usuario es el propietario del proyecto
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  )
  OR
  -- El usuario es el creador de la tarea
  auth.uid() = created_by
  OR
  -- El usuario está asignado a la tarea
  auth.uid() = assigned_to
  OR
  -- El usuario es colaborador del proyecto
  EXISTS (
    SELECT 1 FROM public.project_collaborators
    WHERE project_collaborators.project_id = tasks.project_id
    AND project_collaborators.user_id = auth.uid()
  )
);

-- 5. Política para permitir que los usuarios eliminen tareas de sus proyectos
CREATE POLICY "Usuarios pueden eliminar tareas de sus proyectos"
ON public.tasks
FOR DELETE
USING (
  -- El usuario es el propietario del proyecto
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  )
  OR
  -- El usuario es el creador de la tarea
  auth.uid() = created_by
);

-- 6. Política para la tabla projects (si no existe)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden ver sus proyectos"
ON public.projects
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden crear proyectos"
ON public.projects
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden actualizar sus proyectos"
ON public.projects
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden eliminar sus proyectos"
ON public.projects
FOR DELETE
USING (auth.uid() = user_id);

-- 7. Política para project_collaborators (si existe la tabla)
-- Descomenta si tienes esta tabla
/*
ALTER TABLE public.project_collaborators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Colaboradores pueden ver sus colaboraciones"
ON public.project_collaborators
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Propietarios pueden gestionar colaboradores"
ON public.project_collaborators
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_collaborators.project_id
    AND projects.user_id = auth.uid()
  )
);
*/ 
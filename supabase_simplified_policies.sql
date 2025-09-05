-- Eliminar políticas existentes
DROP POLICY IF EXISTS "Propietario puede gestionar sus proyectos" ON projects;
DROP POLICY IF EXISTS "Miembros pueden ver proyectos" ON projects;

-- Política simplificada para proyectos
CREATE POLICY "Ver y gestionar proyectos"
ON public.projects
FOR ALL
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM project_members
    WHERE project_members.project_id = id
    AND project_members.user_id = auth.uid()
  )
);

-- Política para crear nuevos proyectos
CREATE POLICY "Crear proyectos"
ON public.projects
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
);

-- Política para miembros del proyecto
CREATE POLICY "Gestionar membresías"
ON public.project_members
FOR ALL
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = project_id
    AND projects.user_id = auth.uid()
  )
);

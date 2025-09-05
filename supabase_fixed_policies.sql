-- Eliminar políticas existentes con esquema completo
DROP POLICY IF EXISTS "Acceso básico a proyectos" ON public.projects;
DROP POLICY IF EXISTS "Acceso básico a membresías" ON public.project_members;
DROP POLICY IF EXISTS "Ver y gestionar proyectos" ON public.projects;
DROP POLICY IF EXISTS "Crear proyectos" ON public.projects;
DROP POLICY IF EXISTS "Gestionar membresías" ON public.project_members;

-- Política para ver proyectos (separamos lectura de escritura)
CREATE POLICY "Ver proyectos"
ON public.projects
FOR SELECT
USING (
  -- El usuario es propietario
  user_id = auth.uid()
  OR
  -- O es miembro del proyecto
  EXISTS (
    SELECT 1 FROM public.project_members
    WHERE project_members.project_id = id
    AND project_members.user_id = auth.uid()
  )
);

-- Política para gestionar proyectos
CREATE POLICY "Gestionar proyectos"
ON public.projects
FOR ALL
USING (
  -- Solo el propietario puede modificar/eliminar
  user_id = auth.uid()
)
WITH CHECK (
  -- Solo el propietario puede crear/modificar
  user_id = auth.uid()
);

-- Política para ver membresías
CREATE POLICY "Ver membresías"
ON public.project_members
FOR SELECT
USING (
  -- El usuario puede ver sus propias membresías
  user_id = auth.uid()
  OR
  -- O el propietario puede ver todas las membresías de su proyecto
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_id
    AND projects.user_id = auth.uid()
  )
);

-- Política para gestionar membresías
CREATE POLICY "Gestionar membresías"
ON public.project_members
FOR INSERT UPDATE DELETE
USING (
  -- Solo el propietario del proyecto puede gestionar miembros
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_id
    AND projects.user_id = auth.uid()
  )
)
WITH CHECK (
  -- Verificación adicional para inserciones/actualizaciones
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_id
    AND projects.user_id = auth.uid()
  )
);

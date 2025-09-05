-- Primero eliminamos todas las políticas existentes
DROP POLICY IF EXISTS "Ver y gestionar proyectos" ON projects;
DROP POLICY IF EXISTS "Crear proyectos" ON projects;
DROP POLICY IF EXISTS "Gestionar membresías" ON project_members;

-- Política única y simple para proyectos
CREATE POLICY "Acceso básico a proyectos"
ON public.projects
FOR ALL
USING (
  user_id = auth.uid()
);

-- Política básica para miembros
CREATE POLICY "Acceso básico a membresías"
ON public.project_members
FOR ALL
USING (
  user_id = auth.uid()
);

-- Después de confirmar que esto funciona, podemos agregar más granularidad

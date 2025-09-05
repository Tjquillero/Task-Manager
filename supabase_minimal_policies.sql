-- Eliminar TODAS las políticas existentes
DROP POLICY IF EXISTS "Ver y gestionar proyectos" ON public.projects;
DROP POLICY IF EXISTS "Crear proyectos" ON public.projects;
DROP POLICY IF EXISTS "Gestionar membresías" ON public.project_members;
DROP POLICY IF EXISTS "Acceso básico a proyectos" ON public.projects;
DROP POLICY IF EXISTS "Acceso completo a proyectos" ON public.projects;
DROP POLICY IF EXISTS "Gestión completa de membresías" ON public.project_members;

-- Política más simple posible para proyectos
CREATE POLICY "proyecto_basico"
ON public.projects
FOR ALL
USING (
  user_id = auth.uid()
);

-- Política básica para miembros que no causa recursión
CREATE POLICY "miembro_basico"
ON public.project_members
FOR ALL
USING (
  user_id = auth.uid()
);

-- Política de solo lectura para miembros de proyecto
CREATE POLICY "ver_como_miembro"
ON public.projects
FOR SELECT
USING (
  id IN (
    SELECT project_id 
    FROM public.project_members 
    WHERE user_id = auth.uid()
  )
);

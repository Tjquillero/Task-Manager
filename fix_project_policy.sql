-- Primero eliminamos la política existente
DROP POLICY IF EXISTS "Ver y gestionar proyectos" ON public.projects;

-- Creamos la política modificada
CREATE POLICY "Ver y gestionar proyectos"
ON public.projects
FOR ALL
USING (
  -- Primero verificamos si el usuario es propietario
  user_id = auth.uid() 
  OR 
  -- Luego verificamos si es miembro, pero usando una subquery más directa
  project_id IN (
    SELECT project_id 
    FROM public.project_members 
    WHERE user_id = auth.uid()
  )
);

-- Esta versión evita la recursión al no hacer referencia circular entre tablas
-- y utiliza una subconsulta más eficiente con IN en lugar de EXISTS

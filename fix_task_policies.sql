-- Eliminar políticas existentes para evitar conflictos
DROP POLICY IF EXISTS "Ver tareas autorizadas" ON tasks;
DROP POLICY IF EXISTS "Propietario y creador pueden gestionar tareas" ON tasks;

-- Política simplificada para ver tareas
CREATE POLICY "Ver tareas autorizadas"
ON tasks
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM project_members
    WHERE project_members.project_id = tasks.project_id
    AND project_members.user_id = auth.uid()
  )
  OR created_by = auth.uid()
);

-- Política simplificada para gestionar tareas
CREATE POLICY "Gestionar tareas"
ON tasks
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM project_members
    WHERE project_members.project_id = tasks.project_id
    AND project_members.user_id = auth.uid()
    AND project_members.role = 'admin'
  )
  OR created_by = auth.uid()
);

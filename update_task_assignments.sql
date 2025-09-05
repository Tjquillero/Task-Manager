-- Eliminar las políticas existentes si las hay
DROP POLICY IF EXISTS "Ver asignaciones de tareas" ON task_assignments;
DROP POLICY IF EXISTS "Gestionar asignaciones de tareas" ON task_assignments;

-- Habilitar RLS si no está habilitado
ALTER TABLE task_assignments ENABLE ROW LEVEL SECURITY;

-- Crear las nuevas políticas
CREATE POLICY "Ver asignaciones de tareas"
ON task_assignments FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM tasks
    WHERE tasks.id = task_id
    AND (
      tasks.created_by = auth.uid() OR
      tasks.assigned_to = auth.uid() OR
      EXISTS (
        SELECT 1 FROM project_members
        WHERE project_members.project_id = tasks.project_id
        AND project_members.user_id = auth.uid()
      )
    )
  )
);

CREATE POLICY "Gestionar asignaciones de tareas"
ON task_assignments FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM tasks
    WHERE tasks.id = task_id
    AND tasks.created_by = auth.uid()
  )
);

-- Otorgar permisos necesarios
GRANT SELECT, INSERT, DELETE ON TABLE task_assignments TO authenticated;

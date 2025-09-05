-- Políticas completas para la tabla 'tareas' en Supabase
-- Permite SELECT, INSERT, UPDATE y DELETE solo a usuarios autenticados
-- Puedes ajustar la condición para mayor seguridad según tu modelo de datos

ALTER TABLE tareas ENABLE ROW LEVEL SECURITY;

-- SELECT: permite ver tareas si está autenticado
CREATE POLICY "Permitir ver tareas a usuarios autenticados"
  ON tareas
  FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- INSERT: permite crear tareas si está autenticado
CREATE POLICY "Permitir insertar tareas a usuarios autenticados"
  ON tareas
  FOR INSERT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- UPDATE: permite modificar tareas si está autenticado
CREATE POLICY "Permitir actualizar tareas a usuarios autenticados"
  ON tareas
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- DELETE: permite eliminar tareas si está autenticado
CREATE POLICY "Permitir eliminar tareas a usuarios autenticados"
  ON tareas
  FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Si quieres que solo puedan ver, modificar, eliminar o crear tareas asociadas a su usuario:
-- Reemplaza la condición por: USING (auth.uid() = asignado_a)

-- Aplica este archivo en el editor SQL de Supabase para que todo funcione correctamente.

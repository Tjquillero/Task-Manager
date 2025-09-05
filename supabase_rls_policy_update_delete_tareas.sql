-- Políticas básicas para permitir UPDATE y DELETE en la tabla 'tareas' solo a usuarios autenticados
-- Puedes ajustar la condición para mayor seguridad según tu modelo de datos

CREATE POLICY "Permitir actualizar tareas a usuarios autenticados"
  ON tareas
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Permitir eliminar tareas a usuarios autenticados"
  ON tareas
  FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Si necesitas que solo puedan modificar/eliminar tareas asociadas a su propio usuario:
-- USING (auth.uid() = asignado_a)

-- Aplica y revisa en Supabase SQL editor o consola.

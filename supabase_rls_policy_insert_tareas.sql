-- Política básica para permitir INSERT en la tabla 'tareas' solo a usuarios autenticados
-- Puedes ajustar la condición para mayor seguridad según tu modelo de datos

CREATE POLICY "Permitir insertar tareas a usuarios autenticados"
  ON tareas
  FOR INSERT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Asegúrate de que la tabla tenga RLS habilitado:
ALTER TABLE tareas ENABLE ROW LEVEL SECURITY;

-- Si necesitas que solo puedan insertar tareas asociadas a su propio usuario:
-- USING (auth.uid() = asignado_a)

-- Aplica y revisa en Supabase SQL editor o consola.

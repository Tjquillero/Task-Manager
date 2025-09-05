-- Verificar las políticas existentes en la tabla projects
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'projects'
ORDER BY cmd;

-- Verificar si RLS está habilitado en projects
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'projects';

-- Verificar que el usuario actual existe en la tabla projects
-- (ejecuta esto después de verificar tu user_id en la consola)
-- SELECT * FROM projects WHERE user_id = '0144f47c-d9bc-4e39-...' LIMIT 5; 
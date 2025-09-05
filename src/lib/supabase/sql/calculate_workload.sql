-- Función para calcular la carga de trabajo por usuario en un proyecto
-- Esta función devuelve una tabla con el ID del usuario, nombre completo, 
-- cantidad de tareas asignadas y URL del avatar

CREATE OR REPLACE FUNCTION calculate_workload(project_id uuid)
RETURNS TABLE (
  user_id uuid,
  full_name text,
  task_count bigint,
  avatar_url text,
  email text
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id as user_id,
    p.full_name,
    COUNT(ta.task_id)::bigint as task_count,
    p.avatar_url,
    p.email
  FROM 
    profiles p
  LEFT JOIN 
    task_assignments ta ON p.id = ta.user_id
  LEFT JOIN
    tasks t ON ta.task_id = t.id
  WHERE
    t.project_id = calculate_workload.project_id
  GROUP BY
    p.id, p.full_name, p.avatar_url, p.email
  ORDER BY
    task_count DESC;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener recursos con progreso
-- Esta función devuelve información sobre los recursos y su progreso en un proyecto

CREATE OR REPLACE FUNCTION get_resources_with_progress(project_id uuid)
RETURNS TABLE (
  id uuid,
  full_name text,
  email text,
  avatar_url text,
  tasks bigint,
  completed bigint,
  progress numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.full_name,
    p.email,
    p.avatar_url,
    COUNT(ta.task_id)::bigint as tasks,
    COUNT(CASE WHEN t.status = 'Listo' THEN 1 ELSE NULL END)::bigint as completed,
    CASE 
      WHEN COUNT(ta.task_id) = 0 THEN 0
      ELSE (COUNT(CASE WHEN t.status = 'Listo' THEN 1 ELSE NULL END)::numeric / COUNT(ta.task_id)::numeric) * 100
    END as progress
  FROM 
    profiles p
  LEFT JOIN 
    task_assignments ta ON p.id = ta.user_id
  LEFT JOIN
    tasks t ON ta.task_id = t.id AND t.project_id = get_resources_with_progress.project_id
  GROUP BY
    p.id, p.full_name, p.email, p.avatar_url
  HAVING
    COUNT(ta.task_id) > 0
  ORDER BY
    progress DESC, tasks DESC;
END;
$$ LANGUAGE plpgsql;

-- Instrucciones para ejecutar estas funciones en Supabase:
-- 1. Ve al panel de administración de Supabase
-- 2. Navega a la sección "SQL Editor"
-- 3. Crea un nuevo script y pega este contenido
-- 4. Ejecuta el script para crear las funciones
-- 5. Verifica que las funciones se hayan creado correctamente en la sección "Database" > "Functions"
-- ========= ELIMINAR ANTERIORES DEFINICIONES (CUIDADO: Esto borra tus datos y tablas) =========
-- Es crucial ejecutar esto solo si estás seguro de que quieres resetear tu base de datos.
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS project_members CASCADE;
DROP TABLE IF EXISTS projects CASCADE;

-- ========= EXTENSIONES NECESARIAS =========
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========= CREAR TABLA DE PROYECTOS =========
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========= CREAR TABLA DE MIEMBROS DE PROYECTO =========
CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role TEXT DEFAULT 'miembro' CHECK (role IN ('admin', 'miembro')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(project_id, user_id) -- Evitar duplicados
);

-- ========= CREAR TABLA DE TAREAS =========
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK (status IN ('Pendiente', 'En Progreso', 'Listo')) DEFAULT 'Pendiente',
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    start_date TIMESTAMPTZ,
    due_date TIMESTAMPTZ,
    grupo TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========= HABILITAR RLS =========
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- ========= POLÍTICAS SIMPLIFICADAS PARA PROJECTS =========
-- Política simple: el propietario puede hacer todo con sus proyectos
CREATE POLICY "Propietario puede gestionar sus proyectos"
ON projects FOR ALL
USING (auth.uid() = user_id);

-- ========= POLÍTICAS SIMPLIFICADAS PARA PROJECT_MEMBERS =========
-- Ver membresías propias
CREATE POLICY "Ver mis membresías"
ON project_members FOR SELECT
USING (auth.uid() = user_id);

-- Agregar membresías (solo el propietario del proyecto puede agregar miembros)
CREATE POLICY "Propietario puede agregar miembros"
ON project_members FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_members.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- Actualizar membresías (solo el propietario)
CREATE POLICY "Propietario puede actualizar miembros"
ON project_members FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_members.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- Eliminar membresías (solo el propietario)
CREATE POLICY "Propietario puede eliminar miembros"
ON project_members FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = project_members.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- ========= POLÍTICAS SIMPLIFICADAS PARA TASKS =========
-- Ver tareas: propietario del proyecto, creador de la tarea, o asignado a la tarea
CREATE POLICY "Ver tareas autorizadas"
ON tasks FOR SELECT
USING (
    -- Es el propietario del proyecto
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
    OR
    -- Es el creador de la tarea
    auth.uid() = created_by
    OR
    -- Está asignado a la tarea
    auth.uid() = assigned_to
);

-- Crear tareas: solo el propietario del proyecto
CREATE POLICY "Propietario puede crear tareas"
ON tasks FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
    AND
    auth.uid() = created_by
);

-- Actualizar tareas: propietario del proyecto, creador, o asignado
CREATE POLICY "Actualizar tareas autorizadas"
ON tasks FOR UPDATE
USING (
    -- Es el propietario del proyecto
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
    OR
    -- Es el creador de la tarea
    auth.uid() = created_by
    OR
    -- Está asignado a la tarea
    auth.uid() = assigned_to
);

-- Eliminar tareas: solo el propietario del proyecto o el creador
CREATE POLICY "Eliminar tareas autorizadas"
ON tasks FOR DELETE
USING (
    -- Es el propietario del proyecto
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = tasks.project_id 
        AND projects.user_id = auth.uid()
    )
    OR
    -- Es el creador de la tarea
    auth.uid() = created_by
);

-- ========= TRIGGER SIMPLIFICADO =========
-- Función para agregar al creador como admin del proyecto
CREATE OR REPLACE FUNCTION add_creator_as_admin()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO project_members (project_id, user_id, role)
    VALUES (NEW.id, NEW.user_id, 'admin')
    ON CONFLICT (project_id, user_id) DO NOTHING; -- Evitar errores si ya existe
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para ejecutar la función
DROP TRIGGER IF EXISTS after_project_insert ON projects;
CREATE TRIGGER after_project_insert
    AFTER INSERT ON projects
    FOR EACH ROW
    EXECUTE FUNCTION add_creator_as_admin();

-- ========= FUNCIÓN PARA ACTUALIZAR updated_at =========
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column(); 
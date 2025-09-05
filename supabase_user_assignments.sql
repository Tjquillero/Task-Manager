-- Crear la tabla de perfiles si no existe
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear la tabla de asignaciones de tareas
CREATE TABLE IF NOT EXISTS task_assignments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(task_id, user_id)
);

-- Habilitar RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_assignments ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Usuarios pueden ver todos los perfiles"
    ON profiles FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Usuarios pueden actualizar su propio perfil"
    ON profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id);

-- Políticas para task_assignments
CREATE POLICY "Ver asignaciones de tareas"
    ON task_assignments FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM tasks
            WHERE tasks.id = task_id
            AND (
                -- El usuario es el creador de la tarea
                tasks.created_by = auth.uid()
                OR
                -- El usuario está asignado a la tarea
                tasks.assigned_to = auth.uid()
                OR
                -- El usuario es miembro del proyecto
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
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM tasks
            WHERE tasks.id = task_id
            AND (
                -- El usuario es el creador de la tarea
                tasks.created_by = auth.uid()
                OR
                -- El usuario es el propietario del proyecto
                EXISTS (
                    SELECT 1 FROM projects
                    WHERE projects.id = tasks.project_id
                    AND projects.user_id = auth.uid()
                )
            )
        )
    );

-- Trigger para actualizar el campo updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Función para crear/actualizar el perfil automáticamente
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
    )
    ON CONFLICT (id) DO UPDATE
    SET
        email = EXCLUDED.email,
        full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
        updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger que se ejecuta después de crear un nuevo usuario
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- Permisos necesarios
GRANT SELECT ON TABLE profiles TO authenticated;
GRANT UPDATE ON TABLE profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE task_assignments TO authenticated;

-- Crear tabla task_dependencies para manejar dependencias entre tareas
CREATE TABLE IF NOT EXISTS public.task_dependencies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    depends_on_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint para evitar dependencias duplicadas
    UNIQUE(task_id, depends_on_id),
    
    -- Constraint para evitar dependencias circulares (se maneja a nivel de aplicación)
    CONSTRAINT no_self_dependency CHECK (task_id != depends_on_id)
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_task_dependencies_task_id ON public.task_dependencies(task_id);
CREATE INDEX IF NOT EXISTS idx_task_dependencies_depends_on_id ON public.task_dependencies(depends_on_id);
CREATE INDEX IF NOT EXISTS idx_task_dependencies_created_at ON public.task_dependencies(created_at);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.task_dependencies ENABLE ROW LEVEL SECURITY;

-- Política RLS para permitir acceso a usuarios autenticados que tengan acceso al proyecto
CREATE POLICY "Users can view task dependencies for their projects" ON public.task_dependencies
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.tasks t
            JOIN public.projects p ON t.project_id = p.id
            WHERE (t.id = task_id OR t.id = depends_on_id)
            AND p.user_id = auth.uid()
        )
    );

-- Política RLS para permitir insertar dependencias en proyectos del usuario
CREATE POLICY "Users can create task dependencies for their projects" ON public.task_dependencies
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks t
            JOIN public.projects p ON t.project_id = p.id
            WHERE (t.id = task_id OR t.id = depends_on_id)
            AND p.user_id = auth.uid()
        )
    );

-- Política RLS para permitir actualizar dependencias en proyectos del usuario
CREATE POLICY "Users can update task dependencies for their projects" ON public.task_dependencies
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.tasks t
            JOIN public.projects p ON t.project_id = p.id
            WHERE (t.id = task_id OR t.id = depends_on_id)
            AND p.user_id = auth.uid()
        )
    );

-- Política RLS para permitir eliminar dependencias en proyectos del usuario
CREATE POLICY "Users can delete task dependencies for their projects" ON public.task_dependencies
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.tasks t
            JOIN public.projects p ON t.project_id = p.id
            WHERE (t.id = task_id OR t.id = depends_on_id)
            AND p.user_id = auth.uid()
        )
    );

-- Comentarios para documentar la tabla
COMMENT ON TABLE public.task_dependencies IS 'Tabla para manejar dependencias entre tareas del proyecto';
COMMENT ON COLUMN public.task_dependencies.task_id IS 'ID de la tarea que depende de otra';
COMMENT ON COLUMN public.task_dependencies.depends_on_id IS 'ID de la tarea de la cual depende';
COMMENT ON COLUMN public.task_dependencies.created_at IS 'Fecha de creación de la dependencia'; 
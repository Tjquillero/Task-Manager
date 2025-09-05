-- Tabla de materiales para gestión de recursos materiales/herramientas por proyecto
create table if not exists materials (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  name text not null,
  quantity integer not null default 1,
  description text,
  created_at timestamp with time zone default now()
);

-- Índice para búsquedas rápidas por proyecto
create index if not exists idx_materials_project_id on materials(project_id);

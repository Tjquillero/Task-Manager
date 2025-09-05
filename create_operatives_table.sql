-- Tabla para personal operativo (recursos humanos que no requieren email ni acceso)
create table if not exists operatives (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  full_name text not null,
  avatar_url text,
  created_at timestamp with time zone default now()
);

create index if not exists idx_operatives_project_id on operatives(project_id);

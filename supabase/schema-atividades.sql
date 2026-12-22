-- LínguaViva: atividades, progresso e vínculos
-- NÃO rodar sem aprovação do jônatas. Não altera public.profiles.

create table if not exists public.atividades (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  categoria text,
  nivel text,
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.progresso (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.profiles(id) on delete cascade,
  atividade_id uuid not null references public.atividades(id) on delete cascade,
  concluida boolean not null default false,
  pontos integer not null default 0,
  atualizado_em timestamptz not null default now(),
  unique (aluno_id, atividade_id)
);

create table if not exists public.vinculos (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.profiles(id) on delete cascade,
  responsavel_id uuid references public.profiles(id) on delete set null,
  professor_id uuid references public.profiles(id) on delete set null,
  criado_em timestamptz not null default now(),
  unique (aluno_id, responsavel_id, professor_id)
);

alter table public.atividades enable row level security;
alter table public.progresso enable row level security;
alter table public.vinculos enable row level security;

-- Políticas mínimas: leitura de atividades ativas para usuários logados.
-- Escrita de progresso/vínculos deve ser revisada com as regras de perfil
-- (Gestor/Professor/Responsável/Aluno) antes de liberar em produção.
create policy "atividades ativas visiveis para logados"
  on public.atividades for select to authenticated
  using (ativa = true);

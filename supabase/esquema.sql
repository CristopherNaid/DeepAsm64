-- =====================================================================
-- DeepAsm 64 :: Esquema de base de datos (Supabase / PostgreSQL)
-- Pegar completo en: Supabase -> SQL Editor -> New query -> Run
-- =====================================================================

-- Historial de entrenamientos ejecutados desde la web
create table if not exists public.entrenamientos (
  id            bigint generated always as identity primary key,
  creado_en     timestamptz not null default now(),
  m             real    not null,          -- pendiente objetivo
  b             real    not null,          -- intercepto objetivo
  alfa          real    not null,          -- tasa de aprendizaje
  epocas        integer not null,
  w_final       real,                      -- peso aprendido (XMM1)
  b_final       real,                      -- sesgo aprendido (XMM2)
  mse_final     double precision,          -- error cuadratico medio final
  ciclos_total  bigint,                    -- ciclos medidos con RDTSC
  ns_total      bigint                     -- nanosegundos totales
);

-- Resultados del benchmark (modo continuo sin impresion)
create table if not exists public.benchmarks (
  id            bigint generated always as identity primary key,
  creado_en     timestamptz not null default now(),
  epocas        integer not null,
  iteraciones   integer not null,
  ciclos        bigint  not null,
  ns_total      bigint  not null
);

-- Seguridad a nivel de filas (RLS):
-- la web (clave anon) solo puede LEER; solo el servidor puente
-- (clave service_role, que ignora RLS) puede ESCRIBIR.
alter table public.entrenamientos enable row level security;
alter table public.benchmarks     enable row level security;

drop policy if exists "lectura publica entrenamientos" on public.entrenamientos;
create policy "lectura publica entrenamientos"
  on public.entrenamientos for select to anon, authenticated using (true);

drop policy if exists "lectura publica benchmarks" on public.benchmarks;
create policy "lectura publica benchmarks"
  on public.benchmarks for select to anon, authenticated using (true);

-- Indices para mostrar primero lo mas reciente
create index if not exists idx_entrenamientos_fecha on public.entrenamientos (creado_en desc);
create index if not exists idx_benchmarks_fecha     on public.benchmarks (creado_en desc);

-- Aplicacion «Consulta normativa» (Estatuto Organico + Reglamento de Debates)
create table if not exists public.consultas_normativa (
  id            bigint generated always as identity primary key,
  creado_en     timestamptz not null default now(),
  pregunta      text    not null,
  articulos     text[]  not null,          -- p. ej. {"RD 51","RD 54"}
  ciclos        bigint,                    -- ciclos RDTSC del motor NASM
  pasajes       integer,
  dimensiones   integer
);
alter table public.consultas_normativa enable row level security;
drop policy if exists "lectura publica consultas" on public.consultas_normativa;
create policy "lectura publica consultas"
  on public.consultas_normativa for select to anon, authenticated using (true);
create index if not exists idx_consultas_fecha on public.consultas_normativa (creado_en desc);

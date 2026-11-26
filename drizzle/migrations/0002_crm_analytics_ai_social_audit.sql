-- Tipos
create type public.lead_status as enum ('novo','contactado','visita_agendada','proposta','fechado','perdido');
create type public.lead_source as enum ('formulario','whatsapp','chat_ia','telefone','email','redes_sociais','outro');
create type public.visit_status as enum ('pendente','confirmada','realizada','cancelada');

-- Leads
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  message text,
  property_id uuid references public.properties(id) on delete set null,
  source public.lead_source not null default 'formulario',
  status public.lead_status not null default 'novo',
  preferred_date timestamptz,
  consent boolean not null default false,
  session_id uuid,
  utm jsonb not null default '{}'::jsonb,
  assigned_user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  author_user_id uuid references public.profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

create table public.lead_tasks (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  title text not null,
  due_date timestamptz,
  done boolean not null default false,
  assigned_user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Agenda de visitas
create table public.visits (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  scheduled_at timestamptz not null,
  status public.visit_status not null default 'pendente',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Eventos do site (analytics próprias)
create table public.analytics_events (
  id bigint generated always as identity primary key,
  session_id uuid,
  event text not null,
  page text,
  referrer text,
  device text,
  browser text,
  country text,
  city text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  property_id uuid references public.properties(id) on delete set null,
  duration_ms int,
  created_at timestamptz not null default now()
);

-- Assistente de IA
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid,
  visitor_email text,
  visitor_name text,
  status text not null default 'aberta',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

-- Redes sociais
create table public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  account_id text,
  account_name text,
  access_token_encrypted text,
  token_expires_at timestamptz,
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, account_id)
);

create table public.social_posts (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_post_id text,
  property_id uuid references public.properties(id) on delete set null,
  url text,
  caption text,
  image_url text,
  published_at timestamptz,
  metrics jsonb not null default '{}'::jsonb,
  utm_source text,
  utm_campaign text,
  created_at timestamptz not null default now()
);

create table public.social_metrics (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  day date not null,
  followers int,
  reach int,
  impressions int,
  engagement int,
  clicks int,
  spend numeric(10,2),
  leads int,
  created_at timestamptz not null default now(),
  unique (provider, day)
);

-- Auditoria
create table public.audit_log (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Acesso à API de dados
grant insert on public.leads to anon;
grant select, insert, update, delete on public.leads to authenticated;
grant all on public.leads to service_role;

grant select, insert, update, delete on public.lead_notes to authenticated;
grant all on public.lead_notes to service_role;

grant select, insert, update, delete on public.lead_tasks to authenticated;
grant all on public.lead_tasks to service_role;

grant insert on public.visits to anon;
grant select, insert, update, delete on public.visits to authenticated;
grant all on public.visits to service_role;

grant insert on public.analytics_events to anon;
grant select, insert, update, delete on public.analytics_events to authenticated;
grant all on public.analytics_events to service_role;

grant insert on public.ai_conversations to anon;
grant select, insert, update, delete on public.ai_conversations to authenticated;
grant all on public.ai_conversations to service_role;

grant insert on public.ai_messages to anon;
grant select, insert, update, delete on public.ai_messages to authenticated;
grant all on public.ai_messages to service_role;

grant select, insert, update, delete on public.social_accounts to authenticated;
grant all on public.social_accounts to service_role;

grant select, insert, update, delete on public.social_posts to authenticated;
grant all on public.social_posts to service_role;

grant select, insert, update, delete on public.social_metrics to authenticated;
grant all on public.social_metrics to service_role;

grant insert on public.audit_log to authenticated;
grant select on public.audit_log to authenticated;
grant all on public.audit_log to service_role;

-- Segurança ao nível da linha
alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
alter table public.lead_tasks enable row level security;
alter table public.visits enable row level security;
alter table public.analytics_events enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.social_accounts enable row level security;
alter table public.social_posts enable row level security;
alter table public.social_metrics enable row level security;
alter table public.audit_log enable row level security;

-- Leads: visitantes enviam com consentimento
create policy "leads_public_insert" on public.leads
  for insert to anon with check (consent and name <> '' and (email is not null or phone is not null));
create policy "leads_staff_select" on public.leads
  for select to authenticated using (public.is_staff());
create policy "leads_staff_update" on public.leads
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "leads_staff_insert" on public.leads
  for insert to authenticated with check (public.is_staff());
create policy "leads_admin_delete" on public.leads
  for delete to authenticated using (public.is_admin());

-- Notas e tarefas: só equipa
create policy "lead_notes_staff_all" on public.lead_notes
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "lead_tasks_staff_all" on public.lead_tasks
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Visitas
create policy "visits_public_insert" on public.visits
  for insert to anon with check (status = 'pendente');
create policy "visits_staff_all" on public.visits
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Eventos do site
create policy "events_public_insert" on public.analytics_events
  for insert to anon with check (true);
create policy "events_staff_select" on public.analytics_events
  for select to authenticated using (public.is_staff());
create policy "events_admin_delete" on public.analytics_events
  for delete to authenticated using (public.is_admin());

-- Conversas de IA
create policy "ai_conv_public_insert" on public.ai_conversations
  for insert to anon with check (true);
create policy "ai_conv_staff_select" on public.ai_conversations
  for select to authenticated using (public.is_staff());
create policy "ai_conv_staff_update" on public.ai_conversations
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "ai_msgs_public_insert" on public.ai_messages
  for insert to anon with check (true);
create policy "ai_msgs_staff_select" on public.ai_messages
  for select to authenticated using (public.is_staff());

-- Redes sociais
create policy "social_accounts_admin_all" on public.social_accounts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "social_posts_staff_select" on public.social_posts
  for select to authenticated using (public.is_staff());
create policy "social_posts_staff_write" on public.social_posts
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "social_metrics_staff_select" on public.social_metrics
  for select to authenticated using (public.is_staff());
create policy "social_metrics_staff_write" on public.social_metrics
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Auditoria
create policy "audit_self_insert" on public.audit_log
  for insert to authenticated with check (user_id = auth.uid());
create policy "audit_admin_select" on public.audit_log
  for select to authenticated using (public.is_admin());

-- updated_at automático
drop trigger if exists leads_touch_updated_at on public.leads;
create trigger leads_touch_updated_at
  before update on public.leads
  for each row execute function public.touch_updated_at();

drop trigger if exists visits_touch_updated_at on public.visits;
create trigger visits_touch_updated_at
  before update on public.visits
  for each row execute function public.touch_updated_at();

drop trigger if exists ai_conversations_touch_updated_at on public.ai_conversations;
create trigger ai_conversations_touch_updated_at
  before update on public.ai_conversations
  for each row execute function public.touch_updated_at();
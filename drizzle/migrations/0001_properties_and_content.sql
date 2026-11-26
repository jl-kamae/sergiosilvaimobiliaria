-- Tipos
create type public.property_status as enum ('rascunho','publicado','reservado','vendido','arquivado');
create type public.property_operation as enum ('venda','arrendamento');

-- Equipa (conteúdo público)
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  job_title text,
  bio text,
  photo_url text,
  email text,
  phone text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Imóveis
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  reference text not null unique,
  property_type text not null default 'apartamento',
  operation public.property_operation not null default 'venda',
  status public.property_status not null default 'rascunho',
  price numeric(12,2) not null,
  previous_price numeric(12,2),
  area_util numeric(8,2),
  area_bruta numeric(8,2),
  rooms text not null default 'T3',
  bathrooms int,
  year int,
  energy_certificate text,
  address text,
  zone text,
  council text,
  district text,
  country text not null default 'Portugal',
  latitude double precision,
  longitude double precision,
  approx_latitude double precision,
  approx_longitude double precision,
  description_pt text,
  description_en text,
  features jsonb not null default '[]'::jsonb,
  agent_id uuid references public.team_members(id) on delete set null,
  owner_user_id uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  scheduled_at timestamptz,
  views int not null default 0,
  favorites int not null default 0,
  shares int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Media dos imóveis
create table public.property_media (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  kind text not null default 'foto',
  url text not null,
  caption text,
  is_primary boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Histórico de preços
create table public.property_price_history (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  price numeric(12,2) not null,
  previous_price numeric(12,2),
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

-- Páginas institucionais e legais
create table public.content_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content_md text,
  seo_title text,
  seo_description text,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Blog
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content_md text,
  cover_url text,
  author text,
  tags jsonb not null default '[]'::jsonb,
  seo_title text,
  seo_description text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Testemunhos
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  job_title text,
  quote text not null,
  rating int not null default 5,
  photo_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- FAQ (inclui as do assistente de IA)
create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'geral',
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Banners da página inicial
create table public.home_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_url text,
  link text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Identidade e contactos da empresa (linha única)
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  company_name text not null default 'Sérgio Silva Imobiliária',
  tagline text,
  logo_url text,
  favicon_url text,
  colors jsonb not null default '{}'::jsonb,
  address text,
  phone text,
  whatsapp text,
  email text,
  opening_hours jsonb not null default '{}'::jsonb,
  socials jsonb not null default '{}'::jsonb,
  ai_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Funções auxiliares
create or replace function public.is_property_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'gestor');
$$;

create or replace function public.can_edit_property(_owner uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(auth.uid(), 'admin')
      or public.has_role(auth.uid(), 'gestor')
      or (public.has_role(auth.uid(), 'agente') and _owner = auth.uid());
$$;

-- Acesso à API de dados
grant select on public.team_members to anon;
grant select, insert, update, delete on public.team_members to authenticated;
grant all on public.team_members to service_role;

grant select on public.properties to anon;
grant select, insert, update, delete on public.properties to authenticated;
grant all on public.properties to service_role;

grant select on public.property_media to anon;
grant select, insert, update, delete on public.property_media to authenticated;
grant all on public.property_media to service_role;

grant select on public.property_price_history to authenticated;
grant all on public.property_price_history to service_role;

grant select on public.content_pages to anon;
grant select, insert, update, delete on public.content_pages to authenticated;
grant all on public.content_pages to service_role;

grant select on public.blog_posts to anon;
grant select, insert, update, delete on public.blog_posts to authenticated;
grant all on public.blog_posts to service_role;

grant select on public.testimonials to anon;
grant select, insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;

grant select on public.faq_items to anon;
grant select, insert, update, delete on public.faq_items to authenticated;
grant all on public.faq_items to service_role;

grant select on public.home_banners to anon;
grant select, insert, update, delete on public.home_banners to authenticated;
grant all on public.home_banners to service_role;

grant select on public.site_settings to anon;
grant select, insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;

-- Segurança ao nível da linha
alter table public.team_members enable row level security;
alter table public.properties enable row level security;
alter table public.property_media enable row level security;
alter table public.property_price_history enable row level security;
alter table public.content_pages enable row level security;
alter table public.blog_posts enable row level security;
alter table public.testimonials enable row level security;
alter table public.faq_items enable row level security;
alter table public.home_banners enable row level security;
alter table public.site_settings enable row level security;

-- Equipa
create policy "team_members_public_select" on public.team_members
  for select to anon using (published);
create policy "team_members_staff_select" on public.team_members
  for select to authenticated using (public.is_staff());
create policy "team_members_staff_write" on public.team_members
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Imóveis
create policy "properties_public_select" on public.properties
  for select to anon using (status = 'publicado');
create policy "properties_staff_select" on public.properties
  for select to authenticated using (public.is_staff());
create policy "properties_manager_insert" on public.properties
  for insert to authenticated
  with check (public.is_property_manager() or (public.has_role(auth.uid(), 'agente') and owner_user_id = auth.uid()));
create policy "properties_edit_update" on public.properties
  for update to authenticated
  using (public.can_edit_property(owner_user_id))
  with check (public.can_edit_property(owner_user_id));
create policy "properties_manager_delete" on public.properties
  for delete to authenticated using (public.is_property_manager());

-- Media dos imóveis
create policy "media_public_select" on public.property_media
  for select to anon using (
    exists (select 1 from public.properties p where p.id = property_id and p.status = 'publicado')
  );
create policy "media_staff_select" on public.property_media
  for select to authenticated using (public.is_staff());
create policy "media_staff_write" on public.property_media
  for all to authenticated
  using (
    exists (select 1 from public.properties p where p.id = property_id and public.can_edit_property(p.owner_user_id))
  )
  with check (
    exists (select 1 from public.properties p where p.id = property_id and public.can_edit_property(p.owner_user_id))
  );

-- Histórico de preços (só equipa)
create policy "price_history_staff_select" on public.property_price_history
  for select to authenticated using (public.is_staff());
create policy "price_history_staff_write" on public.property_price_history
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Páginas, blog, testemunhos, FAQ, banners
create policy "pages_public_select" on public.content_pages
  for select to anon using (published);
create policy "pages_staff_select" on public.content_pages
  for select to authenticated using (public.is_staff());
create policy "pages_staff_write" on public.content_pages
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "blog_public_select" on public.blog_posts
  for select to anon using (published);
create policy "blog_staff_select" on public.blog_posts
  for select to authenticated using (public.is_staff());
create policy "blog_staff_write" on public.blog_posts
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "testimonials_public_select" on public.testimonials
  for select to anon using (published);
create policy "testimonials_staff_select" on public.testimonials
  for select to authenticated using (public.is_staff());
create policy "testimonials_staff_write" on public.testimonials
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "faq_public_select" on public.faq_items
  for select to anon using (published);
create policy "faq_staff_select" on public.faq_items
  for select to authenticated using (public.is_staff());
create policy "faq_staff_write" on public.faq_items
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "banners_public_select" on public.home_banners
  for select to anon using (published);
create policy "banners_staff_select" on public.home_banners
  for select to authenticated using (public.is_staff());
create policy "banners_staff_write" on public.home_banners
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Definições do site
create policy "settings_public_select" on public.site_settings
  for select to anon using (true);
create policy "settings_staff_select" on public.site_settings
  for select to authenticated using (public.is_staff());
create policy "settings_staff_update" on public.site_settings
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "settings_admin_insert" on public.site_settings
  for insert to authenticated with check (public.is_admin());

-- updated_at automático
drop trigger if exists properties_touch_updated_at on public.properties;
create trigger properties_touch_updated_at
  before update on public.properties
  for each row execute function public.touch_updated_at();

drop trigger if exists team_members_touch_updated_at on public.team_members;
create trigger team_members_touch_updated_at
  before update on public.team_members
  for each row execute function public.touch_updated_at();

drop trigger if exists content_pages_touch_updated_at on public.content_pages;
create trigger content_pages_touch_updated_at
  before update on public.content_pages
  for each row execute function public.touch_updated_at();

drop trigger if exists blog_posts_touch_updated_at on public.blog_posts;
create trigger blog_posts_touch_updated_at
  before update on public.blog_posts
  for each row execute function public.touch_updated_at();

drop trigger if exists site_settings_touch_updated_at on public.site_settings;
create trigger site_settings_touch_updated_at
  before update on public.site_settings
  for each row execute function public.touch_updated_at();
-- =====================================================================
-- BYU — schéma complet (à exécuter UNE fois dans Supabase > SQL Editor)
-- Idempotent autant que possible : peut être relancé sans casse.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Types ----------------------------------------------------
do $$ begin
  create type user_role      as enum ('client','dev','admin');
  exception when duplicate_object then null; end $$;
do $$ begin
  create type module_kind    as enum ('site','app','landing','shop','dash','ai','brand','api');
  exception when duplicate_object then null; end $$;
do $$ begin
  create type project_status as enum ('draft','quoting','quoted','paid','building','delivered','cancelled');
  exception when duplicate_object then null; end $$;
do $$ begin
  create type module_status  as enum ('pending','offered','assigned','in_progress','submitted','revision','accepted','cancelled');
  exception when duplicate_object then null; end $$;
do $$ begin
  create type mission_status as enum ('pending','accepted','rejected','expired','cancelled');
  exception when duplicate_object then null; end $$;
do $$ begin
  create type payment_status as enum ('pending','held','released','refunded','failed');
  exception when duplicate_object then null; end $$;
do $$ begin
  create type payout_status  as enum ('pending','paid','failed');
  exception when duplicate_object then null; end $$;

-- ---------- Tables ---------------------------------------------------
create table if not exists profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  role         user_role not null default 'client',
  display_name text not null default '',
  avatar_url   text,
  locale       text not null default 'fr',
  phone        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists dev_profiles (
  profile_id        uuid primary key references profiles(id) on delete cascade,
  bio               text,
  portfolio_url     text,
  stack             text[] not null default '{}',
  kinds             module_kind[] not null default '{}',
  hourly_rate       numeric,
  rating            numeric not null default 0,
  jobs_done         int not null default 0,
  accepts_missions  boolean not null default true,
  stripe_account_id text,
  verified_at       timestamptz,
  created_at        timestamptz not null default now()
);

create table if not exists projects (
  id             uuid primary key default gen_random_uuid(),
  client_id      uuid not null references profiles(id) on delete cascade,
  title          text not null,
  brief          text,
  detected_kinds module_kind[],
  status         project_status not null default 'draft',
  options        jsonb not null default '{}'::jsonb,   -- sélection catalogue (items, rush, custom)
  is_custom      boolean not null default false,        -- hors catalogue → chiffrage manuel
  rush           boolean not null default false,
  eta_days       int,
  total_price    numeric,                               -- montant TTC payé par le client (frais inclus)
  service_fee    numeric,                               -- part BYU incluse dans total_price
  currency       text not null default 'EUR',
  stripe_session_id text,
  delivery_date  date,
  started_at     timestamptz,
  delivered_at   timestamptz,
  cancelled_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists projects_client_idx on projects(client_id, created_at desc);

create table if not exists modules (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references projects(id) on delete cascade,
  code            text not null,
  kind            module_kind not null,
  title           text not null,
  description     text,
  price           numeric,          -- rémunération dev
  duration_days   int,
  order_index     int not null default 0,
  status          module_status not null default 'pending',
  assigned_dev_id uuid references profiles(id),
  assigned_at     timestamptz,
  delivered_at    timestamptz,
  accepted_at     timestamptz,
  delivery_url    text,
  delivery_note   text,
  revision_note   text,             -- dernière demande de révision du client
  revision_count  int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists modules_project_idx on modules(project_id, order_index);
create index if not exists modules_dev_idx on modules(assigned_dev_id);

alter table if exists modules add column if not exists revision_note text;
alter table if exists dev_profiles add column if not exists portfolio_url text;

create table if not exists missions (
  id         uuid primary key default gen_random_uuid(),
  module_id  uuid not null references modules(id) on delete cascade,
  dev_id     uuid not null references profiles(id) on delete cascade,
  status     mission_status not null default 'pending',
  offered_at timestamptz not null default now(),
  responded_at timestamptz,
  unique (module_id, dev_id)
);
create index if not exists missions_dev_idx on missions(dev_id, status);

create table if not exists payments (
  id                    uuid primary key default gen_random_uuid(),
  project_id            uuid not null references projects(id) on delete cascade,
  client_id             uuid not null references profiles(id),
  stripe_session_id     text unique,
  stripe_payment_intent text,
  status                payment_status not null default 'pending',
  amount                numeric not null,
  currency              text not null default 'EUR',
  created_at            timestamptz not null default now()
);

create table if not exists payouts (
  id         uuid primary key default gen_random_uuid(),
  module_id  uuid not null references modules(id) on delete cascade,
  dev_id     uuid not null references profiles(id),
  amount     numeric not null,
  status     payout_status not null default 'pending',
  stripe_transfer_id text,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id         uuid primary key default gen_random_uuid(),
  module_id  uuid not null unique references modules(id) on delete cascade,
  client_id  uuid not null references profiles(id),
  dev_id     uuid not null references profiles(id),
  rating     int not null check (rating between 1 and 5),
  comment    text,
  created_at timestamptz not null default now()
);

create table if not exists contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  topic      text not null default 'autre',
  message    text not null,
  user_id    uuid references profiles(id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- updated_at ----------------------------------------------
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists t_profiles_touch on profiles;
create trigger t_profiles_touch before update on profiles for each row execute function touch_updated_at();
drop trigger if exists t_projects_touch on projects;
create trigger t_projects_touch before update on projects for each row execute function touch_updated_at();
drop trigger if exists t_modules_touch on modules;
create trigger t_modules_touch before update on modules for each row execute function touch_updated_at();

-- ---------- Profil auto à l'inscription ------------------------------
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare r user_role;
begin
  r := case when new.raw_user_meta_data->>'role' = 'dev' then 'dev'::user_role else 'client'::user_role end;
  insert into profiles (id, role, display_name)
  values (new.id, r, coalesce(nullif(new.raw_user_meta_data->>'display_name',''), split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  if r = 'dev' then
    insert into dev_profiles (profile_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function my_role() returns user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid();
$$;

-- ---------- RLS ------------------------------------------------------
-- Règle d'or : les clients LISENT leurs données ; toutes les écritures
-- sensibles (prix, statuts, paiements) passent par le serveur Next.js
-- (service role) ou par des fonctions security definer.
alter table profiles     enable row level security;
alter table dev_profiles enable row level security;
alter table projects     enable row level security;
alter table modules      enable row level security;
alter table missions     enable row level security;
alter table payments     enable row level security;
alter table payouts      enable row level security;
alter table reviews      enable row level security;
alter table contact_messages enable row level security;  -- aucune policy : accès serveur uniquement

drop policy if exists profiles_read on profiles;
create policy profiles_read on profiles for select using (auth.uid() = id or role = 'dev' or is_admin());
drop policy if exists profiles_update on profiles;
create policy profiles_update on profiles for update using (auth.uid() = id)
  with check (auth.uid() = id and role = my_role());  -- interdit de s'auto-promouvoir admin

drop policy if exists dev_profiles_read on dev_profiles;
create policy dev_profiles_read on dev_profiles for select using (auth.uid() = profile_id or is_admin());
-- L'annuaire public /developpeurs lit des colonnes choisies via le serveur.
-- Pas de policy UPDATE : verified_at, rating, jobs_done et stripe_account_id
-- ne doivent jamais être modifiables par le dev lui-même. Les écritures passent
-- par les server actions Next.js (service role).
drop policy if exists dev_profiles_update on dev_profiles;

drop policy if exists projects_read on projects;
create policy projects_read on projects for select using (
  client_id = auth.uid() or is_admin()
  or exists (select 1 from modules m where m.project_id = projects.id and m.assigned_dev_id = auth.uid())
  or exists (select 1 from missions mi join modules m on m.id = mi.module_id
             where m.project_id = projects.id and mi.dev_id = auth.uid())
);

drop policy if exists modules_read on modules;
create policy modules_read on modules for select using (
  assigned_dev_id = auth.uid() or is_admin()
  or exists (select 1 from projects p where p.id = modules.project_id and p.client_id = auth.uid())
  or exists (select 1 from missions mi where mi.module_id = modules.id and mi.dev_id = auth.uid())
);

drop policy if exists missions_read on missions;
create policy missions_read on missions for select using (dev_id = auth.uid() or is_admin());

drop policy if exists payments_read on payments;
create policy payments_read on payments for select using (client_id = auth.uid() or is_admin());

drop policy if exists payouts_read on payouts;
create policy payouts_read on payouts for select using (dev_id = auth.uid() or is_admin());

drop policy if exists reviews_read on reviews;
create policy reviews_read on reviews for select using (true);

-- ---------- Paiement confirmé (appelé par le webhook Stripe) ----------
-- Passe le projet en 'paid', enregistre le paiement en escrow et
-- propose chaque module aux devs vérifiés de la bonne spécialité.
create or replace function mark_project_paid(p_project_id uuid, p_session text, p_intent text, p_amount numeric)
returns void language plpgsql security definer set search_path = public as $$
declare v_client uuid;
begin
  select client_id into v_client from projects where id = p_project_id for update;
  if v_client is null then raise exception 'project % not found', p_project_id; end if;

  insert into payments (project_id, client_id, stripe_session_id, stripe_payment_intent, status, amount)
  values (p_project_id, v_client, p_session, p_intent, 'held', p_amount)
  on conflict (stripe_session_id) do nothing;
  if not found then return; end if;  -- webhook rejoué : déjà traité

  update projects set status = 'paid', started_at = now(),
    delivery_date = (now() + make_interval(days => coalesce(eta_days, 7)))::date
  where id = p_project_id;

  update modules set status = 'offered' where project_id = p_project_id and status = 'pending';

  insert into missions (module_id, dev_id)
  select m.id, d.profile_id
  from modules m
  join dev_profiles d on m.kind = any(d.kinds) and d.accepts_missions and d.verified_at is not null
  where m.project_id = p_project_id
  on conflict do nothing;
end $$;

revoke all on function mark_project_paid(uuid, text, text, numeric) from public, anon, authenticated;

-- ---------- Dev : accepter / refuser une mission ----------------------
create or replace function respond_mission(p_mission_id uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v_module uuid;
begin
  select module_id into v_module from missions
   where id = p_mission_id and dev_id = auth.uid() and status = 'pending' for update;
  if v_module is null then raise exception 'mission indisponible'; end if;

  if not p_accept then
    update missions set status = 'rejected', responded_at = now() where id = p_mission_id;
    return;
  end if;

  update modules set status = 'assigned', assigned_dev_id = auth.uid(), assigned_at = now()
   where id = v_module and status in ('pending','offered');
  if not found then raise exception 'module déjà attribué'; end if;

  update missions set status = 'accepted', responded_at = now() where id = p_mission_id;
  update missions set status = 'expired' where module_id = v_module and id <> p_mission_id and status = 'pending';
  update projects set status = 'building'
   where id = (select project_id from modules where id = v_module) and status = 'paid';
end $$;

grant execute on function respond_mission(uuid, boolean) to authenticated;

-- ---------- Validation d'un module par le client -----------------------
-- Atomique : module accepté, versement dev en attente, avis, note moyenne,
-- compteur de missions, et projet « livré » quand tout est validé.
create or replace function accept_module(p_module_id uuid, p_rating int, p_comment text)
returns void language plpgsql security definer set search_path = public as $$
declare m record;
begin
  select mo.*, p.client_id into m from modules mo join projects p on p.id = mo.project_id
   where mo.id = p_module_id for update of mo;
  if m.id is null or m.client_id <> auth.uid() then raise exception 'module introuvable'; end if;
  if m.status <> 'submitted' then raise exception 'ce module n''attend pas de validation'; end if;
  if p_rating is not null and (p_rating < 1 or p_rating > 5) then raise exception 'note invalide'; end if;

  update modules set status = 'accepted', accepted_at = now() where id = m.id;

  if m.assigned_dev_id is not null then
    insert into payouts (module_id, dev_id, amount) values (m.id, m.assigned_dev_id, coalesce(m.price, 0));
    if p_rating is not null then
      insert into reviews (module_id, client_id, dev_id, rating, comment)
      values (m.id, auth.uid(), m.assigned_dev_id, p_rating, nullif(trim(p_comment), ''))
      on conflict (module_id) do nothing;
    end if;
    update dev_profiles d set
      jobs_done = d.jobs_done + 1,
      rating = coalesce((select round(avg(r.rating)::numeric, 2) from reviews r where r.dev_id = d.profile_id), d.rating)
    where d.profile_id = m.assigned_dev_id;
  end if;

  if not exists (select 1 from modules where project_id = m.project_id and status not in ('accepted','cancelled')) then
    update projects set status = 'delivered', delivered_at = now() where id = m.project_id;
  end if;
end $$;

grant execute on function accept_module(uuid, int, text) to authenticated;

-- ---------- Premier admin ----------------------------------------------
-- Après t'être inscrit sur le site, exécute (en remplaçant l'e-mail) :
-- update profiles set role = 'admin'
--  where id = (select id from auth.users where email = 'ton-email@exemple.com');

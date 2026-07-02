-- Cattle Management System — Phase 0/1 schema.
-- Every table carries account_id + RLS from this first migration (§6.1-2).
-- All enum values are English keys (§2.5). Event tables are append-only (§3.4).

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type sex as enum ('male', 'female');
create type animal_origin as enum ('purchased', 'born');
create type animal_status as enum ('active', 'sold', 'dead');
create type transaction_type as enum ('purchase', 'sale');
create type health_event_type as enum ('vaccine', 'deworming', 'other');
create type mating_method as enum ('natural', 'artificial_insemination');
create type mating_result as enum ('pending', 'pregnant', 'failed');
create type expense_category as enum ('feed', 'labor', 'veterinary', 'other');
create type record_entity_type as enum ('animal', 'farm');
create type record_event_type as enum ('purchase', 'sale', 'vaccine', 'transfer', 'mating', 'birth', 'expense');

-- ---------- tenancy ----------
create table account (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- user ↔ account membership; auth.users is Supabase-managed
create table account_member (
  account_id uuid not null references account(id),
  user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (account_id, user_id)
);

-- account of the calling JWT user (used by every RLS policy)
create or replace function current_account_id()
returns uuid
language sql stable security definer set search_path = public
as $$
  select account_id from account_member where user_id = auth.uid() limit 1;
$$;

-- ---------- core tables ----------
create table farm (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  name text not null,
  location text,
  role text,
  created_at timestamptz not null default now()
);

create table animal (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  farm_id uuid not null references farm(id),
  tag text not null,
  sex sex not null,
  entry_date date not null,
  entry_weight numeric not null,
  current_weight numeric,
  origin animal_origin not null,
  status animal_status not null default 'active',
  -- genealogy: nullable, permanent, independent of location (§3.2)
  sire_id uuid references animal(id),
  dam_id uuid references animal(id),
  sire_breed text,
  dam_breed text,
  breed_composition jsonb,
  created_at timestamptz not null default now()
);

create table "transaction" (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  animal_id uuid not null references animal(id),
  type transaction_type not null,
  date date not null,
  price numeric not null,
  created_at timestamptz not null default now()
);

create table health_event (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  animal_id uuid not null references animal(id),
  type health_event_type not null,
  product text not null,
  date date not null,
  created_at timestamptz not null default now()
);

create table movement (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  animal_id uuid not null references animal(id),
  from_farm_id uuid not null references farm(id),
  to_farm_id uuid not null references farm(id),
  date date not null,
  created_at timestamptz not null default now()
);

create table mating (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  dam_id uuid not null references animal(id),
  sire_id uuid references animal(id),
  external_sire jsonb,
  method mating_method not null,
  service_date date not null,
  result mating_result not null default 'pending',
  created_at timestamptz not null default now()
);

create table birth (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  animal_id uuid not null references animal(id),
  mating_id uuid references mating(id),
  farm_id uuid not null references farm(id),
  date date not null,
  created_at timestamptz not null default now()
);

create table expense (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id) default current_account_id(),
  farm_id uuid not null references farm(id),
  category expense_category not null,
  amount numeric not null,
  date date not null,
  created_at timestamptz not null default now()
);

-- central append-only traceability table (§3.2)
create table record (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references account(id),
  entity_type record_entity_type not null,
  entity_id uuid not null,
  event_type record_event_type not null,
  date date not null,
  summary_key text not null,          -- i18n key, never display text
  summary_params jsonb not null default '{}'::jsonb,
  reference_table text not null,
  reference_id uuid not null,
  created_at timestamptz not null default now()
);

create index on animal (account_id, farm_id);
create index on "transaction" (account_id, animal_id);
create index on health_event (account_id, animal_id);
create index on movement (account_id, animal_id);
create index on mating (account_id, dam_id);
create index on birth (account_id, animal_id);
create index on expense (account_id, farm_id);
create index on record (account_id, date desc);

-- ---------- append-only enforcement (§3.4, §6.1-3) ----------
create or replace function forbid_update_delete()
returns trigger language plpgsql as $$
begin
  raise exception 'table % is append-only: corrections are new inserts', tg_table_name;
end;
$$;

do $$
declare tbl text;
begin
  foreach tbl in array array['transaction', 'health_event', 'movement', 'mating', 'birth', 'expense', 'record']
  loop
    execute format(
      'create trigger %I before update or delete on %I for each row execute function forbid_update_delete()',
      tbl || '_append_only', tbl);
  end loop;
end;
$$;

-- ---------- record fan-out triggers (§6.2-7: can't be forgotten from the app) ----------
create or replace function record_transaction() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into record (account_id, entity_type, entity_id, event_type, date, summary_key, summary_params, reference_table, reference_id)
  select new.account_id, 'animal', new.animal_id,
         case when new.type = 'purchase' then 'purchase'::record_event_type else 'sale'::record_event_type end,
         new.date,
         case when new.type = 'purchase' then 'summary.purchase' else 'summary.sale' end,
         jsonb_build_object('tag', a.tag, 'rawPrice', new.price),
         'transaction', new.id
  from animal a where a.id = new.animal_id;
  return new;
end;
$$;
create trigger transaction_record after insert on "transaction" for each row execute function record_transaction();

create or replace function record_health_event() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into record (account_id, entity_type, entity_id, event_type, date, summary_key, summary_params, reference_table, reference_id)
  select new.account_id, 'animal', new.animal_id, 'vaccine', new.date,
         case new.type when 'vaccine' then 'summary.vaccine' when 'deworming' then 'summary.deworming' else 'summary.healthOther' end,
         jsonb_build_object('tag', a.tag, 'product', new.product),
         'health_event', new.id
  from animal a where a.id = new.animal_id;
  return new;
end;
$$;
create trigger health_event_record after insert on health_event for each row execute function record_health_event();

create or replace function record_movement() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into record (account_id, entity_type, entity_id, event_type, date, summary_key, summary_params, reference_table, reference_id)
  select new.account_id, 'animal', new.animal_id, 'transfer', new.date, 'summary.movement',
         jsonb_build_object('tag', a.tag, 'from', ff.name, 'to', tf.name),
         'movement', new.id
  from animal a, farm ff, farm tf
  where a.id = new.animal_id and ff.id = new.from_farm_id and tf.id = new.to_farm_id;
  return new;
end;
$$;
create trigger movement_record after insert on movement for each row execute function record_movement();

create or replace function record_mating() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into record (account_id, entity_type, entity_id, event_type, date, summary_key, summary_params, reference_table, reference_id)
  select new.account_id, 'animal', new.dam_id, 'mating', new.service_date,
         case when new.method = 'natural' then 'summary.matingNatural' else 'summary.matingAI' end,
         jsonb_build_object('tag', a.tag, 'rawResult', new.result),
         'mating', new.id
  from animal a where a.id = new.dam_id;
  return new;
end;
$$;
create trigger mating_record after insert on mating for each row execute function record_mating();

create or replace function record_birth() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into record (account_id, entity_type, entity_id, event_type, date, summary_key, summary_params, reference_table, reference_id)
  select new.account_id, 'animal', new.animal_id, 'birth', new.date,
         case when calf.dam_id is null then 'summary.birthUnknownDam' else 'summary.birth' end,
         jsonb_build_object('tag', calf.tag, 'damTag', dam.tag),
         'birth', new.id
  from animal calf left join animal dam on dam.id = calf.dam_id
  where calf.id = new.animal_id;
  return new;
end;
$$;
create trigger birth_record after insert on birth for each row execute function record_birth();

create or replace function record_expense() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into record (account_id, entity_type, entity_id, event_type, date, summary_key, summary_params, reference_table, reference_id)
  select new.account_id, 'farm', new.farm_id, 'expense', new.date, 'summary.expense',
         jsonb_build_object('rawCategory', new.category, 'rawAmount', new.amount, 'farm', f.name),
         'expense', new.id
  from farm f where f.id = new.farm_id;
  return new;
end;
$$;
create trigger expense_record after insert on expense for each row execute function record_expense();

-- ---------- RLS (§2.2, NFR-01): isolation at the DB, not in app code ----------
do $$
declare tbl text;
begin
  foreach tbl in array array['account', 'account_member', 'farm', 'animal', 'transaction', 'health_event', 'movement', 'mating', 'birth', 'expense', 'record']
  loop
    execute format('alter table %I enable row level security', tbl);
  end loop;
end;
$$;

create policy tenant_select on account for select using (id = current_account_id());
create policy member_select on account_member for select using (user_id = auth.uid());

do $$
declare tbl text;
begin
  foreach tbl in array array['farm', 'animal', 'transaction', 'health_event', 'movement', 'mating', 'birth', 'expense', 'record']
  loop
    execute format('create policy tenant_isolation_select on %I for select using (account_id = current_account_id())', tbl);
    execute format('create policy tenant_isolation_insert on %I for insert with check (account_id = current_account_id())', tbl);
  end loop;
end;
$$;

-- the only permitted updates: animal current state (farm_id via transfers,
-- status via sale/death, current weight); event tables stay insert-only
create policy tenant_isolation_update on animal
  for update using (account_id = current_account_id())
  with check (account_id = current_account_id());

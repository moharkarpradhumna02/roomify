-- Roomify Database Schema & Row Level Security (Supabase / PostgreSQL)
-- Run this in your Supabase SQL Editor to initialize the database.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 2. User Preferences
create table if not exists public.user_preferences (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  preferred_style text not null default 'Modern Mint',
  color_theme text not null default 'Mint Sanctuary',
  default_unit text not null default 'cm',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

create policy "Users can view their own preferences"
  on public.user_preferences for select
  using (auth.uid() = user_id);

create policy "Users can insert their own preferences"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own preferences"
  on public.user_preferences for update
  using (auth.uid() = user_id);

-- 3. Room Projects
create table if not exists public.room_projects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  room_type text not null default 'Living Room',
  style text not null default 'Modern Mint',
  color_theme text not null default 'Mint Sanctuary',
  thumbnail_data_url text,
  is_saved_design boolean not null default false,
  last_edited_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.room_projects enable row level security;

create policy "Users can view their own projects"
  on public.room_projects for select
  using (auth.uid() = user_id);

create policy "Users can create their own projects"
  on public.room_projects for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own projects"
  on public.room_projects for update
  using (auth.uid() = user_id);

create policy "Users can delete their own projects"
  on public.room_projects for delete
  using (auth.uid() = user_id);

-- 4. Room Dimensions (Individual rooms inside a project)
create table if not exists public.room_dimensions (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.room_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  room_name text not null default 'Living room',
  width numeric not null default 230,
  length numeric not null default 230,
  height numeric not null default 180,
  unit text not null default 'cm',
  wall_material text not null default 'alabaster',
  floor_material text not null default 'herringbone',
  lighting_preset text not null default 'Daylight',
  lighting_intensity numeric not null default 1.0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.room_dimensions enable row level security;

create policy "Users can view their own room dimensions"
  on public.room_dimensions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own room dimensions"
  on public.room_dimensions for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own room dimensions"
  on public.room_dimensions for update
  using (auth.uid() = user_id);

create policy "Users can delete their own room dimensions"
  on public.room_dimensions for delete
  using (auth.uid() = user_id);

-- 5. Furniture Placements
create table if not exists public.furniture_placements (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.room_projects(id) on delete cascade,
  room_id uuid not null references public.room_dimensions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  element_type text not null,
  label text not null,
  pos_x numeric not null default 0,
  pos_y numeric not null default 0,
  pos_z numeric not null default 0,
  rot_y numeric not null default 0,
  scale numeric not null default 1,
  color text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.furniture_placements enable row level security;

create policy "Users can view their own furniture placements"
  on public.furniture_placements for select
  using (auth.uid() = user_id);

create policy "Users can insert their own furniture placements"
  on public.furniture_placements for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own furniture placements"
  on public.furniture_placements for update
  using (auth.uid() = user_id);

create policy "Users can delete their own furniture placements"
  on public.furniture_placements for delete
  using (auth.uid() = user_id);

-- 6. Saved Designs (Snapshots / Versioned Designs)
create table if not exists public.saved_designs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.room_projects(id) on delete cascade,
  name text not null,
  snapshot_json jsonb not null default '{}'::jsonb,
  thumbnail_data_url text,
  created_at timestamptz not null default now()
);

alter table public.saved_designs enable row level security;

create policy "Users can view their own saved designs"
  on public.saved_designs for select
  using (auth.uid() = user_id);

create policy "Users can insert their own saved designs"
  on public.saved_designs for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own saved designs"
  on public.saved_designs for delete
  using (auth.uid() = user_id);

-- Automatic profile + preferences creation on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Parejas Like - Schema Supabase
-- Ejecuta este SQL en el SQL Editor de tu proyecto Supabase (Dashboard > SQL Editor)

-- Perfiles: id = auth.uid() para usuarios reales. Se crean automáticamente al registrarse.
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Usuario',
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);

alter table public.profiles add column if not exists age integer;
alter table public.profiles add column if not exists settings jsonb default '{}';
alter table public.profiles add column if not exists gallery jsonb default '[]';

-- Crear perfil automáticamente al registrarse (correo)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), 'Usuario')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Publicaciones
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  text text not null,
  created_at timestamptz default now()
);

-- Me gusta
create table if not exists public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (post_id, user_id)
);

-- Comentarios (user_id = auth.uid(), user_name para mostrar)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null,
  user_name text not null,
  text text not null,
  created_at timestamptz default now()
);

-- Índices para consultas frecuentes
create index if not exists idx_posts_user_id on public.posts(user_id);
create index if not exists idx_posts_created_at on public.posts(created_at desc);
create index if not exists idx_likes_post_id on public.likes(post_id);
create index if not exists idx_comments_post_id on public.comments(post_id);

-- RLS: permitir lectura pública, escritura según reglas
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;

-- Perfiles (RLS): lectura pública; solo el dueño puede insertar/actualizar SU propio perfil
create policy "Perfiles lectura pública" on public.profiles for select using (true);
create policy "Perfiles insertar propio" on public.profiles for insert with check (auth.uid() = id);
create policy "Perfiles actualizar propio" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- Posts: todos pueden leer; solo autenticados pueden insertar (user_id = auth.uid())
create policy "Posts lectura pública" on public.posts for select using (true);
create policy "Posts insertar" on public.posts for insert with check (auth.uid() = user_id);
create policy "Posts eliminar propio" on public.posts for delete using (auth.uid() = user_id);

-- Likes: todos pueden leer; autenticados insertar/eliminar
create policy "Likes lectura" on public.likes for select using (true);
create policy "Likes insertar" on public.likes for insert with check (auth.uid() = user_id);
create policy "Likes eliminar" on public.likes for delete using (auth.uid() = user_id);

-- Comentarios: todos pueden leer; autenticados insertar
create policy "Comments lectura" on public.comments for select using (true);
create policy "Comments insertar" on public.comments for insert with check (true);

-- Permitir que los perfiles se inserten con cualquier id (para bots). Ajustamos: solo permitir insert si id = auth.uid() OR id != auth.uid() para que anon pueda insertar bots. En realidad los bots los insertamos desde el backend o con service role. Para simplificar, permitimos insert en profiles sin check (así podemos seedear bots con un script que use anon y insert profiles con ids aleatorios). Mejor: crear perfiles de bot con una función o desde el cliente con una política más permisiva.
-- Para que la app pueda insertar perfiles "bot" sin auth, necesitamos allow insert without auth.uid() = id. Por defecto anon no puede insertar en profiles si with check (auth.uid() = id) porque los bots no tienen auth.uid(). Así que: o insertamos bots con service role desde un script, o permitimos insert en profiles para todos (menos seguro). Voy a dejar la política estricta: solo insert con auth.uid() = id. Los bots se pueden seedear desde el Dashboard con SQL o con una Edge Function. Añado un comentario en el schema.
-- Solicitudes de amistad
create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz default now(),
  unique(from_id, to_id)
);

-- Amigos (pares bidireccionales)
create table if not exists public.friends (
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  primary key (user_id, friend_id),
  check (user_id != friend_id)
);

-- Mensajes directos
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  text text not null,
  created_at timestamptz default now()
);

create index if not exists idx_friend_requests_to on public.friend_requests(to_id);
create index if not exists idx_friend_requests_from on public.friend_requests(from_id);
create index if not exists idx_friends_user on public.friends(user_id);
create index if not exists idx_messages_from_to on public.messages(from_id, to_id);
create index if not exists idx_messages_created on public.messages(created_at);

alter table public.friend_requests enable row level security;
alter table public.friends enable row level security;
alter table public.messages enable row level security;

create policy "Friend requests select" on public.friend_requests for select using (true);
create policy "Friend requests insert" on public.friend_requests for insert with check (auth.uid() = from_id);
create policy "Friend requests update to" on public.friend_requests for update using (auth.uid() = to_id);

create policy "Friends select" on public.friends for select using (true);
create policy "Friends insert" on public.friends for insert with check (auth.uid() = user_id or auth.uid() = friend_id);

create policy "Messages select" on public.messages for select using (auth.uid() = from_id or auth.uid() = to_id);
create policy "Messages insert" on public.messages for insert with check (auth.uid() = from_id);

-- Migración: Parejas Like - Perfiles extendidos y creación automática
-- Ejecutar en Supabase SQL Editor si ya tenías el schema anterior.

-- 1. Añadir columnas al perfil (nombre, fotos, configuración rosa)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS age integer,
  ADD COLUMN IF NOT EXISTS settings jsonb DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS gallery jsonb DEFAULT '[]';

COMMENT ON COLUMN public.profiles.settings IS 'Configuración de la app (tema, notificaciones, etc.)';
COMMENT ON COLUMN public.profiles.gallery IS 'Galería de fotos: [{ "id": "...", "url": "..." }]';

-- 2. Crear perfil automáticamente cuando un usuario se registra (Auth)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1), 'Usuario')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 3. RLS: solo el dueño puede editar su perfil (reforzar políticas)
DROP POLICY IF EXISTS "Perfiles actualizar propio" ON public.profiles;
CREATE POLICY "Perfiles actualizar propio"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Asegurar que solo el propio usuario puede insertar su perfil (id = auth.uid())
DROP POLICY IF EXISTS "Perfiles insertar propio" ON public.profiles;
CREATE POLICY "Perfiles insertar propio"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Lectura pública para que otros vean perfiles
DROP POLICY IF EXISTS "Perfiles lectura pública" ON public.profiles;
CREATE POLICY "Perfiles lectura pública"
  ON public.profiles FOR SELECT
  USING (true);

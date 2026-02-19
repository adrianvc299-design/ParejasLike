# Autenticación Parejas Like (Supabase)

## 1. Crear proyecto en Supabase

1. Entra en [supabase.com](https://supabase.com) y crea un proyecto.
2. En **Project Settings → API** copia la **Project URL** y la clave **anon public**.

## 2. Variables de entorno

En la raíz del proyecto crea `.env`:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

Reinicia el servidor de desarrollo tras cambiar `.env`.

## 3. Ejecutar el schema

- **Proyecto nuevo:** En el **SQL Editor** de Supabase ejecuta todo el contenido de `schema.sql`.
- **Proyecto que ya tenía la app:** Ejecuta primero `schema.sql` (por si faltan tablas) y luego la migración `migrations/001_extend_profiles_for_parejas.sql` para añadir columnas `age`, `settings`, `gallery` y el trigger de creación automática de perfil.

## 4. Autenticación por correo

En Supabase: **Authentication → Providers → Email**:

- Activa **Email**.
- Para pruebas locales puedes desactivar **Confirm email** para entrar sin confirmar el correo.

## 5. Seguridad (RLS)

Las políticas en `profiles` ya están definidas en el schema:

- **SELECT:** Cualquiera puede leer perfiles (para ver otros usuarios).
- **INSERT:** Solo si `id = auth.uid()` (solo tu propio perfil).
- **UPDATE:** Solo si `auth.uid() = id` (cada usuario solo puede editar su propio perfil).

Así cada usuario solo puede crear/actualizar la fila de perfil que corresponde a su ID de Auth.

## 6. Guardado automático al iniciar sesión

Al iniciar sesión la app:

1. Obtiene la sesión de Supabase Auth.
2. Carga el perfil de `profiles` (nombre, avatar_url, bio, age, settings, gallery).
3. Rellena el estado de la app y, si corresponde, el de configuración (configuración rosa / tema).

La configuración y la galería se guardan en el perfil al cambiarlas, y se recuperan en el siguiente login.

## 7. Notificaciones (solicitudes de amistad)

- **En la app:** Al enviar una solicitud de amistad, el destinatario la ve en el icono 🔔 (Notificaciones) de la barra superior: badge con el número de no leídas y lista al hacer clic.
- **Realtime (Supabase):** Para que el destinatario reciba la notificación al instante sin recargar, activa Realtime en la tabla `friend_requests`: en el Dashboard de Supabase → **Database** → **Replication** → activa la replicación para la tabla `public.friend_requests`.
- **Notificaciones del navegador:** La primera vez que el usuario abre el desplegable de notificaciones se pide permiso. Si lo acepta, cuando llegue una nueva solicitud (vía Realtime) se mostrará también una notificación nativa del sistema. El `manifest.json` y el tema están configurados para que la PWA pueda usar notificaciones.

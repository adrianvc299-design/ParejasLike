# Configuración de Supabase para Parejas Like

Esta guía te permite **dejar de usar solo datos locales** y usar **Supabase en la nube**, para poder **iniciar sesión desde cualquier dispositivo** y tener tus datos sincronizados.

---

## 1. Crear el proyecto en Supabase

1. Entra en **[supabase.com](https://supabase.com)** e inicia sesión (o crea una cuenta).
2. Pulsa **"New project"**.
3. Elige tu **organización** (o crea una).
4. Rellena:
   - **Name:** por ejemplo `parejas-like`
   - **Database password:** guárdala en un lugar seguro (la necesitas para acceder a la base de datos desde el dashboard).
   - **Region:** la más cercana a tus usuarios.
5. Pulsa **"Create new project"** y espera a que se cree (1–2 minutos).

---

## 2. Obtener URL y API Key

1. En el menú izquierdo ve a **Project Settings** (icono de engranaje).
2. Entra en **API**.
3. Copia estos dos valores:
   - **Project URL** (ej: `https://xxxxxxxx.supabase.co`)
   - **anon public** (clave larga que empieza por `eyJ...`)  
     Esta es la clave pública; la app la usa en el navegador. **No** uses la clave `service_role` en el frontend.

---

## 3. Variables de entorno (.env)

En la **raíz de tu proyecto** (donde está `package.json`):

1. Crea un archivo llamado **`.env`** (si no existe).
2. Añade estas líneas sustituyendo por tus valores:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

- **Importante:** Los nombres deben ser exactamente `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Vite solo expone variables que empiezan por `VITE_`).
- Puedes copiar el contenido de **`.env.example`** y pegar tus URL y clave.

3. **Reinicia el servidor de desarrollo** después de crear o cambiar `.env`:
   - Detén el servidor (Ctrl+C).
   - Vuelve a ejecutar `npm run dev`.

Sin estas variables, la app sigue usando solo datos locales (localStorage) y **no** podrás iniciar sesión desde otro dispositivo.

---

## 4. Tablas necesarias en la base de datos

La app usa **Supabase Auth** para usuarios (login/registro) y la tabla **`profiles`** (y otras) para el resto de datos. No hace falta una tabla "users" aparte: Auth guarda los usuarios en `auth.users` y nosotros enlazamos un **perfil** por usuario.

### Tablas que debes crear

| Tabla            | Uso |
|------------------|-----|
| **profiles**     | Un registro por usuario: nombre, avatar, bio, edad, configuración, galería. El `id` coincide con `auth.users.id`. |
| **posts**        | Publicaciones del muro (user_id, texto, fecha). |
| **likes**        | Me gusta (post_id, user_id). |
| **comments**     | Comentarios en posts. |
| **friend_requests** | Solicitudes de amistad (from_id, to_id, status). |
| **friends**      | Parejas de amigos (user_id, friend_id). |
| **messages**     | Mensajes directos (from_id, to_id, text). |

### Cómo crear las tablas

1. En Supabase, ve a **SQL Editor**.
2. Pulsa **"New query"**.
3. Abre el archivo **`supabase/schema.sql`** de este proyecto y **copia todo su contenido**.
4. Pégalo en el editor de Supabase y pulsa **Run**.

Ese script:

- Crea la tabla **profiles** (y columnas extra: `age`, `settings`, `gallery`).
- Crea un **trigger** para que, al registrarse un usuario en Auth, se cree automáticamente su fila en `profiles`.
- Crea el resto de tablas (posts, likes, comments, friend_requests, friends, messages).
- Activa **RLS** (Row Level Security) y define políticas para que cada usuario solo pueda editar sus propios datos donde corresponda.

Si ya tenías un proyecto con un schema antiguo, puedes ejecutar además la migración **`supabase/migrations/001_extend_profiles_for_parejas.sql`** para añadir columnas y el trigger sin borrar datos.

---

## 5. Autenticación por correo (Auth)

1. En Supabase ve a **Authentication** → **Providers**.
2. En **Email** asegúrate de que está **activado**.
3. Para **pruebas locales** puedes desactivar **"Confirm email"**: así podrás entrar justo después de registrarte sin abrir el correo.
4. Para **producción** suele ser mejor dejar **"Confirm email"** activado y configurar el correo de confirmación (SMTP en Project Settings → Authentication).

### Recuperar contraseña

La app incluye **“¿Olvidaste tu contraseña?”** en la pantalla de login. Para que el enlace del correo funcione:

1. En Supabase: **Authentication** → **URL Configuration**.
2. En **Redirect URLs** añade la URL de tu página de nueva contraseña, por ejemplo:
   - En local: `http://localhost:5173/reset-password`
   - En producción: `https://tu-dominio.com/reset-password`
3. Opcional: configura **SMTP** (Authentication → SMTP Settings) para que los correos de recuperación no vayan a spam.

---

## 6. Cómo usa la app el SDK de Supabase

Con **`.env`** configurado:

- **Login:** usa `supabase.auth.signInWithPassword({ email, password })`. La sesión se guarda en Supabase y se recupera en cualquier dispositivo.
- **Registro:** usa `supabase.auth.signUp({ email, password, options: { data: { name } } })`. Se crea el usuario en Auth y el trigger crea (o actualiza) su fila en `profiles`.
- **Datos:** la app lee y escribe en las tablas (`profiles`, `posts`, `likes`, etc.) usando el cliente de Supabase; ya no depende de localStorage para esos datos.

El código de login y registro está en **`src/context/AuthContext.jsx`** y usa el SDK de Supabase cuando existen `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. La conexión con Supabase se hace en **`src/lib/supabase.js`** usando esas variables.

---

## 7. Resumen rápido

1. Crear proyecto en [supabase.com](https://supabase.com).
2. Copiar **Project URL** y **anon public** (API → Project Settings).
3. Crear **`.env`** en la raíz con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Ejecutar **`supabase/schema.sql`** en el SQL Editor de Supabase.
5. Activar **Email** en Authentication → Providers (y opcionalmente desactivar "Confirm email" para pruebas).
6. Reiniciar el servidor (`npm run dev`) y probar registro e inicio de sesión.

A partir de ahí, la app usará la base de datos en la nube y podrás **iniciar sesión desde cualquier dispositivo** con la misma cuenta.

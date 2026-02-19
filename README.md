# Social - App tipo Facebook

Una red social simplificada inspirada en Facebook, con React + Vite.

## Publicar la app en internet

Para tener una URL pública (ej. `https://tu-app.vercel.app`), sigue la guía **[PUBLICAR.md](PUBLICAR.md)** (Vercel o Netlify).

## Cómo ejecutarla

1. Instala dependencias:
   ```bash
   npm install
   ```

2. Arranca el servidor de desarrollo:
   ```bash
   npm run dev
   ```

3. Abre en el navegador la URL que muestre (por ejemplo `http://localhost:5173`).

### Entrar desde el móvil (misma WiFi)

Con el servidor en marcha (`npm run dev`), la app también se sirve en la red local. En la terminal verás algo como:

- **Local:** `http://localhost:5173`
- **Network:** `http://192.168.x.x:5173`

En el **teléfono**, conectado a la **misma WiFi** que el ordenador, abre el navegador y escribe la URL **Network** (la que empieza por `http://192.168...`). Así podrás usar Parejas Like desde el móvil mientras desarrollas.

## Acceso de prueba (modo sin Supabase)

Hay **3 cuentas** listas para probar (misma contraseña: **123**):

| Cuenta  | Correo           | Contraseña |
|---------|------------------|------------|
| María   | maria@test.com   | 123        |
| Carlos  | carlos@test.com  | 123        |
| Ana     | ana@test.com     | 123        |

También puedes **Regístrate** y crear una cuenta nueva. Los datos se guardan en `localStorage`.

---

## Cómo probar solicitudes de amistad y mensajes

Para comprobar que se envía una solicitud y se puede escribir entre dos cuentas:

1. **Abre la app** (por ejemplo `http://localhost:5173`).

2. **Inicia sesión con la primera cuenta** (ej. **maria@test.com** / **123**).

3. **Entra en el perfil de la otra persona**  
   - En el feed, haz clic en el **nombre del autor** de cualquier publicación (ej. "Carlos López") para ir a su perfil,  
   - o escribe en la barra del navegador: `http://localhost:5173/profile/2` (2 = Carlos) o `/profile/3` (Ana).

4. **Envía la solicitud de amistad**  
   - En su perfil verás el botón **«Añadir como amigo»**. Haz clic.  
   - Debe aparecer **«Solicitud enviada»**.

5. **Cierra sesión** (botón **Salir** arriba a la derecha) e **inicia sesión con la segunda cuenta** (ej. **carlos@test.com** / **123**).

6. **Acepta la solicitud**  
   - Arriba haz clic en **👥 Amigos** (o ve a `/friends`).  
   - En **Solicitudes recibidas** verás a María. Pulsa **Aceptar**.

7. **Abre el chat y escribe**  
   - En **Amigos**, junto a María, haz clic en **«Enviar mensaje»**,  
   - o arriba clic en **💬 Mensajes** y elige la conversación con María.  
   - Escribe un mensaje y **Enviar**. Debe aparecer en azul (tuyo) y en gris el de la otra cuenta si cambias de usuario.

**Con dos ventanas** (una normal y una ventana privada/otro navegador): inicia sesión con María en una y con Carlos en la otra; así puedes ver en tiempo real la solicitud, aceptarla y chatear sin cerrar sesión.

---

## Activar inicio de sesión real (Supabase)

Para **dejar de usar solo datos locales**, **usar base de datos en la nube** e **iniciar sesión desde cualquier dispositivo**, sigue la guía detallada:

- **[docs/SUPABASE_CONFIGURACION.md](docs/SUPABASE_CONFIGURACION.md)** — Crear proyecto, tablas necesarias (profiles, posts, etc.), variables `.env` y Auth.

Resumen rápido:

### 1. Crear proyecto en Supabase

1. Entra en [supabase.com](https://supabase.com) y crea un proyecto (nombre y contraseña de base de datos).
2. Espera a que el proyecto esté listo.

### 2. Ejecutar el esquema de la base de datos

1. En el proyecto: **SQL Editor** → **New query**.
2. Copia **todo** el contenido del archivo `supabase/schema.sql` del proyecto.
3. Pégalo en el editor y pulsa **Run**. Debe crearse las tablas: `profiles`, `posts`, `likes`, `comments`, `friend_requests`, `friends`, `messages`.

### 3. Desactivar confirmación de email (para pruebas)

Para poder **registrarte e iniciar sesión al momento** sin esperar un correo:

1. En Supabase: **Authentication** → **Providers** → **Email**.
2. Desactiva **"Confirm email"** (o **Confirmar correo**).
3. Guarda. Así las cuentas nuevas quedan listas para iniciar sesión de inmediato.

(Si lo dejas activado, tras registrarte tendrás que confirmar el correo antes de poder entrar.)

### 4. Configurar variables en tu proyecto

1. En Supabase: **Project Settings** (engranaje) → **API**.
2. Copia **Project URL** y **anon public** (clave pública).
3. En la raíz de tu proyecto crea un archivo **`.env`** con:

   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

   (Sustituye por tu URL y tu clave anon.)

4. Reinicia el servidor: para el que esté corriendo (`Ctrl+C`) y ejecuta de nuevo `npm run dev`.

### 5. Comprobar que está activo

- En **Iniciar sesión** debe aparecer: *"Inicio de sesión en la nube (Supabase). Misma cuenta en todos los dispositivos."*
- En **Regístrate** verás: *"Cuenta en la nube (Supabase). Podrás iniciar sesión desde cualquier dispositivo."*

### 6. Probar con dos cuentas reales

1. **Regístrate** con un correo (ej. `cuenta1@ejemplo.com`) y un nombre. Entras directo al feed.
2. **Cierra sesión** y **regístrate** con otro correo (ej. `cuenta2@ejemplo.com`). Ya tienes dos cuentas reales.
3. Con **cuenta1**: ve al perfil de cuenta2 (busca su nombre en una publicación o entra por **Amigos** si aparece). Pulsa **Añadir como amigo**.
4. Con **cuenta2**: entra en **👥 Amigos** → **Solicitudes recibidas** → **Aceptar** a cuenta1.
5. Con **cuenta2** (o cuenta1): **💬 Mensajes** → elige la conversación con el otro → escribe y **Enviar**.

Los mensajes y la amistad quedan guardados en Supabase; si cierras sesión y vuelves a entrar, seguirán ahí.

Sin las variables `VITE_SUPABASE_*`, la app usa solo `localStorage` (modo demo).

---

## Desplegar en internet (Vercel)

1. Sube el proyecto a GitHub (o GitLab/Bitbucket).
2. Entra en [vercel.com](https://vercel.com) e **Import project** desde tu repo.
3. Si usas Supabase, en el proyecto de Vercel ve a **Settings → Environment Variables** y añade:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Despliega. Vercel usará `npm run build` y servirá la carpeta `dist`.

También puedes desplegar en **Netlify** (build command: `npm run build`, publish directory: `dist`) con las mismas variables de entorno.

---

## Funcionalidades

- **Página de perfil de usuario**: portada, avatar, nombre, bio (si existe), estadísticas y publicaciones.
- **Me gusta**: el botón cambia de color (azul) al hacer clic.
- **Modo oscuro**: botón 🌙/☀️ en la barra superior; preferencia guardada en `localStorage`.
- **Configuración** tipo Facebook: privacidad, notificaciones, seguridad, bloqueos, idioma, etc.
- **Inicio de sesión y registro** (local o con Supabase).
- **Feed**, publicar, comentarios, bloquear usuarios, perfiles bot (solo en modo local).

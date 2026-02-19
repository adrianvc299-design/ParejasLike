# Cómo publicar la app en internet

Sigue estos pasos para que tu app tenga una URL pública (por ejemplo `https://tu-app.vercel.app`).

---

## Opción A: Vercel (recomendado)

### 1. Subir el proyecto a GitHub

1. Crea una cuenta en [github.com](https://github.com) si no tienes.
2. Clic en **New repository** → nombre por ejemplo `social-app` → **Create repository**.
3. En tu PC, abre **terminal** en la carpeta del proyecto:
   ```bash
   cd "c:\Users\adria\Desktop\cursor aplicacion"
   ```
4. Inicializa Git y sube el código (sustituye `TU_USUARIO` y `social-app` por tu usuario y nombre del repo):
   ```bash
   git init
   git add .
   git commit -m "Primera subida"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/social-app.git
   git push -u origin main
   ```
   Si te pide usuario y contraseña, usa un **Personal Access Token** de GitHub (Settings → Developer settings → Personal access tokens).

### 2. Desplegar en Vercel

1. Entra en [vercel.com](https://vercel.com) e **inicia sesión** (puedes usar “Continue with GitHub”).
2. Clic en **Add New** → **Project**.
3. **Import** el repositorio `social-app` (o el nombre que hayas usado). Si no aparece, conecta tu cuenta de GitHub a Vercel.
4. En **Configure Project**:
   - **Framework Preset**: Vite (debería detectarlo).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - No hace falta cambiar nada más. Clic en **Deploy**.
5. Espera 1–2 minutos. Al terminar verás algo como: **Visit** → `https://social-app-xxx.vercel.app`.

Esa URL es tu app publicada.

### 3. (Opcional) Usar Supabase en la app publicada

Si quieres cuentas reales y base de datos en la versión publicada:

1. En Vercel: tu proyecto → **Settings** → **Environment Variables**.
2. Añade:
   - **Name:** `VITE_SUPABASE_URL` → **Value:** tu URL de Supabase.
   - **Name:** `VITE_SUPABASE_ANON_KEY` → **Value:** tu clave anon de Supabase.
3. **Save** y en **Deployments** haz un **Redeploy** del último despliegue.

---

## Opción B: Netlify

1. Sube el proyecto a GitHub (igual que en la Opción A, pasos 1–4).
2. Entra en [netlify.com](https://netlify.com) → **Add new site** → **Import an existing project** → **GitHub** → elige el repo.
3. Configuración:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. **Deploy**. Te dará una URL tipo `https://nombre-random.netlify.app`.

Para Supabase en Netlify: **Site settings** → **Environment variables** → añade `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` → **Trigger deploy** de nuevo.

---

## Dominio personalizado

Si ya tienes un dominio (por ejemplo `miapp.com` o `parejaslike.es`) puedes usarlo en lugar de `tu-app.vercel.app` o `nombre.netlify.app`.

### En Vercel

1. En [vercel.com](https://vercel.com) entra en tu **proyecto**.
2. Ve a **Settings** → **Domains**.
3. Escribe tu dominio (ej. `miapp.com` o `www.miapp.com`) y pulsa **Add**.
4. Vercel te mostrará qué registros DNS debes crear en tu proveedor de dominio:
   - **Si usas solo el dominio (ej. `miapp.com`):** suele pedir un registro **A** apuntando a `76.76.21.21` (o la IP que indique Vercel).
   - **Si usas subdominio (ej. `www.miapp.com`):** suele pedir un **CNAME** de `www` a `cname.vercel-dns.com`.
5. En la web de quien te vende el dominio (GoDaddy, Namecheap, Cloudflare, Google Domains, etc.) entra en **DNS** o **Gestión de DNS** y crea esos registros. Los cambios pueden tardar unos minutos u horas en propagarse.
6. En Vercel, cuando detecte que el DNS está bien, el dominio aparecerá como **Verified** y tu app se servirá en `https://miapp.com`.

Vercel suele dar **HTTPS automático** (certificado SSL) para tu dominio.

### En Netlify

1. En [netlify.com](https://netlify.com) entra en tu **site**.
2. Ve a **Domain management** (o **Site configuration** → **Domain management**).
3. Pulsa **Add custom domain** o **Options** → **Add custom domain**.
4. Escribe tu dominio y sigue las instrucciones. Netlify te dirá:
   - Para dominio raíz (ej. `miapp.com`): crear un **A** o **ALIAS/ANAME** a la IP que indique Netlify, o usar su **Netlify DNS** si delegas los DNS ahí.
   - Para `www`: crear un **CNAME** de `www` a `nombre-de-tu-site.netlify.app`.
5. Crea esos registros en el panel DNS de tu proveedor de dominio (si usas Cloudflare, ver la sección siguiente).
6. Cuando Netlify verifique el dominio, tendrás HTTPS automático en tu dominio.

**Resumen Netlify + Cloudflare:** En Netlify añades el dominio en Domain management. En Cloudflare (tu dominio → DNS → Records) creas: **CNAME** `www` → `tu-site.netlify.app` (proxy naranja); para la raíz, **CNAME** `@` → `tu-site.netlify.app` o **A** `@` → `75.2.60.5`. Sustituye `tu-site` por el nombre que te dio Netlify (ej. `social-app-abc123`).

### Configurar el dominio con Cloudflare

Si vas a **crear o gestionar el dominio con Cloudflare**:

1. **Entra en [dash.cloudflare.com](https://dash.cloudflare.com)** e inicia sesión.
2. **Añade el sitio:**
   - Si **compras el dominio en Cloudflare**: Registers → **Register a new domain** (o usa el que ya tengas).
   - Si el dominio está en **otro registrador** (GoDaddy, Namecheap, etc.): **Add a site** → escribe tu dominio → elige plan (gratis basta) → Cloudflare te dará **dos nameservers** (ej. `ada.ns.cloudflare.com` y `bob.ns.cloudflare.com`). Ve al panel de tu registrador y sustituye los nameservers del dominio por esos dos. Cuando Cloudflare detecte el cambio (puede tardar hasta 24 h), el dominio estará activo en Cloudflare.
3. **En Cloudflare**, entra en tu dominio → **DNS** → **Records**.
4. **Añade los registros que te pida Vercel o Netlify:**

   **Si desplegaste en Vercel:**
   - Para **dominio raíz** (ej. `miapp.com`):  
     Tipo **A** · Nombre **@** · Valor **76.76.21.21** · Proxy: **Activado** (nube naranja) está bien.
   - Para **www**:  
     Tipo **CNAME** · Nombre **www** · Objetivo **cname.vercel-dns.com** · Proxy: **Activado** (naranja).

   **Si desplegaste en Netlify:**
   - Para **dominio raíz**:  
     Tipo **CNAME** · Nombre **@** · Objetivo **nombre-de-tu-site.netlify.app** (Netlify lo acepta en muchos casos). O el **A** que te indique Netlify.
   - Para **www**:  
     Tipo **CNAME** · Nombre **www** · Objetivo **nombre-de-tu-site.netlify.app** · Proxy: **Activado**.

5. **En Vercel o Netlify** añade el dominio (Settings → Domains / Domain management) como se explica arriba. Cuando Cloudflare haya propagado los DNS, la plataforma verificará el dominio y activará HTTPS.

Con Cloudflare tendrás además caché y protección DDoS del proxy (nube naranja). Si algo falla, prueba temporalmente con la nube **gris** (solo DNS, sin proxy) en ese registro.

### Resumen

| Dónde compras el dominio | Qué hacer |
|--------------------------|-----------|
| Cloudflare | Añadir el sitio, configurar nameservers si el dominio viene de otro registrador, y crear en **DNS** los registros A/CNAME que pida Vercel o Netlify. |
| Cualquier registrador (GoDaddy, Namecheap, etc.) | Añadir en su panel DNS los registros **A** o **CNAME** que te pida Vercel o Netlify. |
| Vercel Domains / Netlify DNS | Si compras o transfieres el dominio ahí, la configuración suele ser automática. |

Después de configurar el dominio, si usas **Supabase** o **Daily**, no hace falta cambiar nada en las variables de entorno: la app seguirá funcionando en tu dominio personalizado. Si en Supabase has puesto URLs de redirección (por ejemplo para login), añade también `https://tudominio.com` y `https://tudominio.com/**` en **Authentication → URL Configuration** de Supabase.

---

## Comprobar el build en tu PC

Antes de publicar, verifica que compile bien:

```bash
cd "c:\Users\adria\Desktop\cursor aplicacion"
npm install
npm run build
```

Si no hay errores, se crea la carpeta `dist`. Eso es lo que Vercel/Netlify usan para publicar.

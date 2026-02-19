# Videollamadas con Daily.co

La app puede usar **Daily.co** para videollamadas (en lugar del WebRTC directo). La **API key de Daily no debe estar nunca en el frontend**; se usa solo en un endpoint en tu servidor que crea salas.

---

## 1. Cuenta y API key en Daily

1. Entra en **[daily.co](https://www.daily.co)** y crea una cuenta o inicia sesión.
2. Ve a **Developers** en el dashboard y copia tu **API key**.

---

## 2. Endpoint en el servidor (Vercel)

El proyecto incluye una función serverless en `api/create-daily-room.js` pensada para **Vercel**.

1. **Despliega la app en Vercel** (si aún no lo has hecho), de modo que la carpeta `api/` se despliegue como funciones serverless.
2. En el proyecto de Vercel: **Settings → Environment Variables**.
3. Añade una variable:
   - **Name:** `DAILY_API_KEY`
   - **Value:** tu API key de Daily (la que copiaste en el paso 1).
4. Redespliega para que la variable se aplique.

La URL del endpoint será algo como:

`https://tu-app.vercel.app/api/create-daily-room`

---

## 3. Variable en el frontend (.env)

En la raíz del proyecto, en tu archivo **`.env`**, añade (con tu URL real):

```env
VITE_DAILY_CREATE_ROOM_URL=https://tu-app.vercel.app/api/create-daily-room
```

Sustituye `tu-app.vercel.app` por el dominio que te haya dado Vercel.

Reinicia el servidor de desarrollo (`npm run dev`) después de cambiar `.env`.

---

## 4. Comportamiento

- Si **no** defines `VITE_DAILY_CREATE_ROOM_URL`, las videollamadas siguen usando **WebRTC** con Supabase (como hasta ahora).
- Si **sí** la defines, al iniciar una videollamada la app:
  1. Llama a tu endpoint (POST) para crear una sala en Daily.
  2. Recibe la URL de la sala y la envía al otro usuario por Supabase.
  3. Ambos entran en la misma sala con **Daily Prebuilt** (interfaz de Daily con cámara, micrófono y colgar).

La API key de Daily **solo** se usa en el servidor (variable `DAILY_API_KEY` en Vercel); el frontend solo conoce la URL de tu endpoint.

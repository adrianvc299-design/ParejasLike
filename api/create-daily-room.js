/**
 * Endpoint serverless (Vercel) para crear una sala de Daily.co.
 * La API key de Daily NO se expone al frontend; solo se usa aquí.
 *
 * Variables de entorno en Vercel:
 *   DAILY_API_KEY = tu API key de Daily (Developers en dashboard.daily.co)
 *
 * Uso desde el frontend:
 *   POST a la URL de este endpoint (ej. https://tu-app.vercel.app/api/create-daily-room)
 *   Body opcional: { "name": "nombre-sala" } (solo letras, números, guiones, guión bajo)
 *   Respuesta: { "url": "https://xxx.daily.co/xxx" }
 */

const DAILY_API_URL = 'https://api.daily.co/v1/rooms';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const apiKey = process.env.DAILY_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'DAILY_API_KEY no configurada en el servidor' });
  }

  let body = {};
  try {
    if (req.body && typeof req.body === 'object') body = req.body;
  } catch (_) {}

  const name = typeof body.name === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(body.name)
    ? body.name
    : `room-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  try {
    const response = await fetch(DAILY_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ name }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error || data.message || 'Error al crear la sala',
      });
    }

    const url = data.url;
    if (!url) {
      return res.status(500).json({ error: 'La API no devolvió la URL de la sala' });
    }

    return res.status(200).json({ url });
  } catch (err) {
    console.error('create-daily-room error:', err);
    return res.status(500).json({ error: 'Error de conexión con Daily' });
  }
}

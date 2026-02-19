// Usuarios y publicaciones de ejemplo. Los bots se mezclan con datos guardados en localStorage.

// Usuarios principales (con login: maria@test.com / 123, etc.)
const mainUsers = [
  { id: '1', name: 'María García', email: 'maria@test.com', password: '123', avatar: null, age: 28 },
  { id: '2', name: 'Carlos López', email: 'carlos@test.com', password: '123', avatar: null, age: 32 },
  { id: '3', name: 'Ana Martínez', email: 'ana@test.com', password: '123', avatar: null, age: 26 },
];

// Perfiles bot (no tienen cuenta de acceso, solo aparecen en la app)
const botUsers = [
  { id: 'b1', name: 'Laura Fernández', email: 'bot@social.local', password: '', avatar: null, age: 24 },
  { id: 'b2', name: 'Pablo Sánchez', email: 'bot@social.local', password: '', avatar: null, age: 31 },
  { id: 'b3', name: 'Elena Rodríguez', email: 'bot@social.local', password: '', avatar: null, age: 27 },
  { id: 'b4', name: 'Miguel Torres', email: 'bot@social.local', password: '', avatar: null, age: 29 },
  { id: 'b5', name: 'Isabel Ruiz', email: 'bot@social.local', password: '', avatar: null, age: 33 },
  { id: 'b6', name: 'David González', email: 'bot@social.local', password: '', avatar: null, age: 26 },
  { id: 'b7', name: 'Carmen López', email: 'bot@social.local', password: '', avatar: null, age: 35 },
  { id: 'b8', name: 'Javier Martínez', email: 'bot@social.local', password: '', avatar: null, age: 30 },
  { id: 'b9', name: 'Sofia Hernández', email: 'bot@social.local', password: '', avatar: null, age: 23 },
  { id: 'b10', name: 'Daniel Díaz', email: 'bot@social.local', password: '', avatar: null, age: 28 },
  { id: 'b11', name: 'Lucía Moreno', email: 'bot@social.local', password: '', avatar: null, age: 25 },
  { id: 'b12', name: 'Alejandro Jiménez', email: 'bot@social.local', password: '', avatar: null, age: 34 },
  { id: 'b13', name: 'Marta Álvarez', email: 'bot@social.local', password: '', avatar: null, age: 27 },
  { id: 'b14', name: 'Roberto Romero', email: 'bot@social.local', password: '', avatar: null, age: 38 },
  { id: 'b15', name: 'Patricia Navarro', email: 'bot@social.local', password: '', avatar: null, age: 29 },
  { id: 'b16', name: 'Francisco Molina', email: 'bot@social.local', password: '', avatar: null, age: 41 },
  { id: 'b17', name: 'Rosa Serrano', email: 'bot@social.local', password: '', avatar: null, age: 26 },
  { id: 'b18', name: 'Antonio Ramos', email: 'bot@social.local', password: '', avatar: null, age: 32 },
  { id: 'b19', name: 'Cristina Blanco', email: 'bot@social.local', password: '', avatar: null, age: 24 },
  { id: 'b20', name: 'Fernando Márquez', email: 'bot@social.local', password: '', avatar: null, age: 36 },
  { id: 'b21', name: 'Nuria Vega', email: 'bot@social.local', password: '', avatar: null, age: 22 },
  { id: 'b22', name: 'Sergio Cabrera', email: 'bot@social.local', password: '', avatar: null, age: 30 },
  { id: 'b23', name: 'Beatriz Reyes', email: 'bot@social.local', password: '', avatar: null, age: 28 },
  { id: 'b24', name: 'Raúl Núñez', email: 'bot@social.local', password: '', avatar: null, age: 27 },
  { id: 'b25', name: 'Olga Iglesias', email: 'bot@social.local', password: '', avatar: null, age: 35 },
  { id: 'b26', name: 'Andrés Garrido', email: 'bot@social.local', password: '', avatar: null, age: 29 },
  { id: 'b27', name: 'Teresa Cortés', email: 'bot@social.local', password: '', avatar: null, age: 31 },
  { id: 'b28', name: 'Víctor Delgado', email: 'bot@social.local', password: '', avatar: null, age: 26 },
  { id: 'b29', name: 'Eva Ortega', email: 'bot@social.local', password: '', avatar: null, age: 25 },
  { id: 'b30', name: 'Héctor Prieto', email: 'bot@social.local', password: '', avatar: null, age: 33 },
  { id: 'b31', name: 'Claudia Santana', email: 'bot@social.local', password: '', avatar: null, age: 23 },
  { id: 'b32', name: 'Iván Cruz', email: 'bot@social.local', password: '', avatar: null, age: 28 },
  { id: 'b33', name: 'Lorena Peña', email: 'bot@social.local', password: '', avatar: null, age: 30 },
  { id: 'b34', name: 'Óscar Gil', email: 'bot@social.local', password: '', avatar: null, age: 27 },
  { id: 'b35', name: 'Natalia Rubio', email: 'bot@social.local', password: '', avatar: null, age: 26 },
  { id: 'b36', name: 'Gonzalo Medina', email: 'bot@social.local', password: '', avatar: null, age: 34 },
  { id: 'b37', name: 'Verónica Guerrero', email: 'bot@social.local', password: '', avatar: null, age: 29 },
  { id: 'b38', name: 'Rubén Soto', email: 'bot@social.local', password: '', avatar: null, age: 31 },
  { id: 'b39', name: 'Adriana Vargas', email: 'bot@social.local', password: '', avatar: null, age: 24 },
  { id: 'b40', name: 'Marcos Castillo', email: 'bot@social.local', password: '', avatar: null, age: 28 },
];

export const initialUsers = [...mainUsers, ...botUsers];

// Publicaciones de ejemplo (mezcla de usuarios principales y bots)
const now = Date.now();
const oneMin = 60000;
const oneHour = 3600000;
const oneDay = 86400000;

const postTemplates = [
  { userId: '1', text: '¡Buenos días! Que tengan un excelente día 🌅', ago: 1 * oneHour },
  { userId: '2', text: 'Acabo de terminar un proyecto increíble. Muy contento con el resultado.', ago: 2 * oneHour },
  { userId: '3', text: '¿Alguien conoce un buen lugar para comer por el centro?', ago: 1 * oneDay },
  { userId: 'b1', text: 'Mañana con buen café y mejor compañía ☕', ago: 0.5 * oneHour },
  { userId: 'b2', text: 'Recomiendo esta serie que estoy viendo. Atrapa desde el primer capítulo.', ago: 3 * oneHour },
  { userId: 'b3', text: 'Feliz de haber retomado el gimnasio 💪', ago: 5 * oneHour },
  { userId: 'b4', text: 'Nadie me preguntó pero el mejor desayuno es tostada con aguacate.', ago: 6 * oneHour },
  { userId: 'b5', text: '¿Algún plan para el finde? Yo aún no tengo nada.', ago: 8 * oneHour },
  { userId: 'b6', text: 'Cumpleaños de mi sobrino hoy. Se hace mayor 🎂', ago: 10 * oneHour },
  { userId: 'b7', text: 'Lluvia y manta. Plan perfecto para esta tarde.', ago: 12 * oneHour },
  { userId: 'b8', text: 'Primer día en el nuevo trabajo. Nervios y emoción a partes iguales.', ago: 1 * oneDay },
  { userId: 'b9', text: 'Concierto increíble anoche. Gracias a quien me acompañó 🎵', ago: 1 * oneDay + 2 * oneHour },
  { userId: 'b10', text: 'Si tienes una idea, escríbela. Nunca sabes a dónde puede llevarte.', ago: 1 * oneDay + 4 * oneHour },
  { userId: 'b11', text: 'Reunión de antiguos compañeros de clase. Qué buenos recuerdos.', ago: 1 * oneDay + 6 * oneHour },
  { userId: 'b12', text: 'Corriendo por el parque. El cuerpo pide movimiento.', ago: 1 * oneDay + 8 * oneHour },
  { userId: 'b13', text: 'Libro nuevo empezado. Promete.', ago: 2 * oneDay },
  { userId: 'b14', text: 'Receta de la abuela: hoy toca cocido. La casa huele genial.', ago: 2 * oneDay + 2 * oneHour },
  { userId: 'b15', text: 'A veces el mejor plan es no tener plan.', ago: 2 * oneDay + 5 * oneHour },
  { userId: 'b16', text: 'Vuelo mañana temprano. A ver si duermo algo 😴', ago: 2 * oneDay + 8 * oneHour },
  { userId: 'b17', text: 'Cumple años mi mejor amiga. Te quiero 🎉', ago: 3 * oneDay },
  { userId: 'b18', text: 'Día de limpieza en casa. Encontré fotos de hace 10 años.', ago: 3 * oneDay + 3 * oneHour },
  { userId: 'b19', text: 'Nueva temporada de mi serie favorita. Ya tengo plan para el finde.', ago: 3 * oneDay + 6 * oneHour },
  { userId: 'b20', text: 'Después de tanto tiempo, por fin una cena en familia.', ago: 4 * oneDay },
  { userId: 'b21', text: 'El gato se ha subido al teclado otra vez. Ayuda.', ago: 4 * oneDay + 2 * oneHour },
  { userId: 'b22', text: 'Recomendación: el podcast que están haciendo ahora es muy bueno.', ago: 4 * oneDay + 4 * oneHour },
  { userId: 'b23', text: 'Atardecer desde la ventana. Pequeños momentos.', ago: 4 * oneDay + 7 * oneHour },
  { userId: 'b24', text: '¿Alguien más tiene la sensación de que la semana vuela?', ago: 5 * oneDay },
  { userId: 'b25', text: 'Café con leche y croissant. Buenos días a todos.', ago: 5 * oneDay + 1 * oneHour },
  { userId: 'b26', text: 'Ya está aquí el frío. Sacad la ropa de invierno.', ago: 5 * oneDay + 3 * oneHour },
  { userId: 'b27', text: 'Gracias por los mensajes de ayer. Se agradece mucho.', ago: 5 * oneDay + 5 * oneHour },
  { userId: 'b28', text: 'Noche de juegos de mesa. Quién gane hoy paga la cena.', ago: 5 * oneDay + 8 * oneHour },
  { userId: 'b29', text: 'Aprendiendo algo nuevo cada día. Hoy toca fotografía.', ago: 6 * oneDay },
  { userId: 'b30', text: 'Felicidades a los que empiezan nueva etapa hoy 🎓', ago: 6 * oneDay + 2 * oneHour },
  { userId: 'b31', text: 'Sin palabras. Qué día más bonito.', ago: 6 * oneDay + 4 * oneHour },
  { userId: 'b32', text: 'Si alguien busca recomendación de restaurante por la zona, que hable conmigo.', ago: 6 * oneDay + 6 * oneHour },
  { userId: 'b33', text: 'Merienda de trabajo productiva. A veces un cambio de sitio ayuda.', ago: 7 * oneDay },
  { userId: 'b34', text: 'Cumple mi madre. Todo el amor para ella 💕', ago: 7 * oneDay + 1 * oneHour },
  { userId: 'b35', text: 'Lista de tareas hecha. A por el día.', ago: 7 * oneDay + 3 * oneHour },
  { userId: 'b36', text: 'Vuelta al pueblo este finde. Necesitaba desconectar.', ago: 7 * oneDay + 5 * oneHour },
  { userId: 'b37', text: 'Película que me han recomendado mil veces. Hoy la veo.', ago: 7 * oneDay + 7 * oneHour },
  { userId: 'b38', text: 'Después de mucho pensarlo, me he apuntado a ese curso. Ilusionado.', ago: 8 * oneDay },
  { userId: 'b39', text: 'Pequeñas victorias de lunes: café hecho, correos contestados.', ago: 8 * oneDay + 2 * oneHour },
  { userId: 'b40', text: 'Buenas noches. Que mañana sea un buen día para todos.', ago: 8 * oneDay + 4 * oneHour },
  { userId: 'b1', text: 'Ya es viernes otra vez. ¿Qué planes tenéis?', ago: 9 * oneDay },
  { userId: 'b5', text: 'Encontré esta frase hoy: "El momento perfecto es ahora."', ago: 9 * oneDay + 1 * oneHour },
  { userId: 'b12', text: 'Entreno hecho. Cuerpo cansado pero mente despejada.', ago: 9 * oneDay + 2 * oneHour },
  { userId: 'b18', text: 'Reunión de amigos este sábado. Cuánto tiempo.', ago: 9 * oneDay + 4 * oneHour },
  { userId: 'b25', text: 'Domingo de descanso y lectura. Nada más.', ago: 10 * oneDay },
  { userId: 'b3', text: 'Nueva receta probada. Nota: 10.', ago: 10 * oneDay + 2 * oneHour },
  { userId: 'b7', text: 'Paseo por el río. El otoño se nota en el aire.', ago: 10 * oneDay + 5 * oneHour },
  { userId: 'b15', text: 'A veces hace falta un día sin planes. Hoy es ese día.', ago: 11 * oneDay },
  { userId: 'b22', text: 'Empezando la semana con buena música y mejor actitud.', ago: 11 * oneDay + 1 * oneHour },
  { userId: 'b30', text: 'Gracias por los cumpleaños de ayer. Me hicisteis el día ❤️', ago: 11 * oneDay + 3 * oneHour },
];

export const initialPosts = postTemplates.map((p, i) => ({
  id: `p${i + 1}`,
  userId: p.userId,
  text: p.text,
  timestamp: now - p.ago,
}));

// Fusiona usuarios iniciales (incl. bots) con los guardados (cuentas nuevas del usuario)
export const getStoredUsers = () => {
  try {
    const data = localStorage.getItem('social_users');
    if (!data) return initialUsers;
    const parsed = JSON.parse(data);
    const initialIds = new Set(initialUsers.map((u) => u.id));
    const extra = parsed.filter((u) => !initialIds.has(u.id));
    return [...initialUsers, ...extra];
  } catch {
    return initialUsers;
  }
};

// Fusiona publicaciones iniciales con las nuevas creadas por el usuario
export const getStoredPosts = () => {
  try {
    const data = localStorage.getItem('social_posts');
    if (!data) return initialPosts.sort((a, b) => b.timestamp - a.timestamp);
    const parsed = JSON.parse(data);
    const initialIds = new Set(initialPosts.map((p) => p.id));
    const extra = parsed.filter((p) => !initialIds.has(p.id));
    const merged = [...initialPosts, ...extra];
    return merged.sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return initialPosts.sort((a, b) => b.timestamp - a.timestamp);
  }
};

export const getStoredLikes = () => {
  try {
    const data = localStorage.getItem('social_likes');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const getStoredComments = () => {
  try {
    const data = localStorage.getItem('social_comments');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

// Solicitudes de amistad: { id, fromId, toId, createdAt }
export const getStoredFriendRequests = () => {
  try {
    const data = localStorage.getItem('social_friend_requests');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

// Amigos: pares [userId, friendId] (solo un sentido; el otro se deduce)
export const getStoredFriends = () => {
  try {
    const data = localStorage.getItem('social_friends');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

// Mensajes: { id, fromId, toId, text, createdAt }
export const getStoredMessages = () => {
  try {
    const data = localStorage.getItem('social_messages');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

// Preguntas rompe-hielo: el usuario elige 3 y escribe su respuesta
export const ICEBREAKER_QUESTIONS = [
  { id: 'q1', text: 'Mi cita ideal es...' },
  { id: 'q2', text: 'No soporto que...' },
  { id: 'q3', text: 'Algo que me hace reír siempre...' },
  { id: 'q4', text: 'Mi lugar favorito para desconectar...' },
  { id: 'q5', text: 'Una película que podría ver mil veces...' },
  { id: 'q6', text: 'Mi superpoder sería...' },
  { id: 'q7', text: 'Lo que más valoro en una persona es...' },
  { id: 'q8', text: 'Un plan perfecto para el finde...' },
  { id: 'q9', text: 'Algo que siempre quise aprender...' },
  { id: 'q10', text: 'La mejor conversación es sobre...' },
];

// Icebreakers por usuario: { [userId]: [{ questionId, questionText, answer }] } (máx. 3)
export const getStoredIcebreakers = () => {
  try {
    const data = localStorage.getItem('social_icebreakers');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

// Comentarios en respuestas rompe-hielo: { [targetUserId_questionId]: [{ id, fromId, fromName, text, timestamp }] }
export const getStoredIcebreakerComments = () => {
  try {
    const data = localStorage.getItem('social_icebreaker_comments');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

// Foto de perfil por usuario (localStorage): { [userId]: url (base64 o URL) }
export const getStoredProfileAvatars = () => {
  try {
    const data = localStorage.getItem('social_profile_avatars');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const setStoredProfileAvatar = (userId, url) => {
  try {
    const prev = getStoredProfileAvatars();
    const next = { ...prev, [userId]: url };
    localStorage.setItem('social_profile_avatars', JSON.stringify(next));
  } catch (_) {}
};

// Galería de fotos por usuario: { [userId]: [{ id, url }] }
export const getStoredProfileGallery = () => {
  try {
    const data = localStorage.getItem('social_profile_gallery');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const setStoredProfileGallery = (userId, photos) => {
  try {
    const prev = getStoredProfileGallery();
    const next = { ...prev, [userId]: photos };
    localStorage.setItem('social_profile_gallery', JSON.stringify(next));
  } catch (_) {}
};

// Última vez que el usuario leyó cada conversación: { [otherId]: timestamp }
export const getStoredLastRead = (userId) => {
  try {
    const data = localStorage.getItem(`social_last_read_${userId}`);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const setStoredLastRead = (userId, otherId, timestamp) => {
  try {
    const prev = getStoredLastRead(userId);
    const next = { ...prev, [otherId]: timestamp };
    localStorage.setItem(`social_last_read_${userId}`, JSON.stringify(next));
  } catch (_) {}
};

// Notificaciones leídas por usuario: { [userId]: [ 'notif_id_1', ... ] }
const NOTIFICATION_READ_KEY = 'social_notification_read';
export const getStoredNotificationRead = (userId) => {
  try {
    const data = localStorage.getItem(NOTIFICATION_READ_KEY);
    const obj = data ? JSON.parse(data) : {};
    return Array.isArray(obj[userId]) ? obj[userId] : [];
  } catch {
    return [];
  }
};
export const setStoredNotificationRead = (userId, notificationId) => {
  try {
    const data = localStorage.getItem(NOTIFICATION_READ_KEY);
    const obj = data ? JSON.parse(data) : {};
    const list = Array.isArray(obj[userId]) ? obj[userId] : [];
    if (!list.includes(notificationId)) {
      obj[userId] = [...list, notificationId];
      localStorage.setItem(NOTIFICATION_READ_KEY, JSON.stringify(obj));
    }
  } catch (_) {}
};

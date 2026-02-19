import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import './Settings.css';

const SECTIONS = [
  { id: 'account', label: 'Cuenta', icon: '👤' },
  { id: 'privacy', label: 'Privacidad', icon: '🔒' },
  { id: 'security', label: 'Seguridad e inicio de sesión', icon: '🛡️' },
  { id: 'notifications', label: 'Notificaciones', icon: '🔔' },
  { id: 'blocking', label: 'Bloqueos', icon: '🚫' },
  { id: 'language', label: 'Idioma y región', icon: '🌐' },
  { id: 'timeline', label: 'Cronología y etiquetado', icon: '📋' },
  { id: 'stories', label: 'Historias', icon: '📖' },
  { id: 'face', label: 'Reconocimiento facial', icon: '👁️' },
  { id: 'ads', label: 'Publicidad', icon: '📢' },
  { id: 'accessibility', label: 'Accesibilidad', icon: '♿' },
  { id: 'sessions', label: 'Dónde has iniciado sesión', icon: '📱' },
];

const OPTIONS = {
  whoCanSee: [
    { value: 'public', label: 'Público' },
    { value: 'friends', label: 'Amigos' },
    { value: 'only_me', label: 'Solo yo' },
    { value: 'no_one', label: 'Nadie' },
  ],
  whoCanSeePlusEveryone: [
    { value: 'public', label: 'Público' },
    { value: 'friends', label: 'Amigos' },
    { value: 'only_me', label: 'Solo yo' },
  ],
  friendRequests: [
    { value: 'everyone', label: 'Todos' },
    { value: 'friends_of_friends', label: 'Amigos de amigos' },
  ],
  languages: [
    { value: 'es', label: 'Español' },
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
    { value: 'de', label: 'Deutsch' },
    { value: 'pt', label: 'Português' },
  ],
  dateFormats: [
    { value: 'DD/MM/YYYY', label: 'DD/MM/AAAA' },
    { value: 'MM/DD/YYYY', label: 'MM/DD/AAAA' },
    { value: 'YYYY-MM-DD', label: 'AAAA-MM-DD' },
  ],
};

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="settings-row">
      <div className="settings-row-text">
        <span className="settings-row-label">{label}</span>
        {description && <span className="settings-row-desc">{description}</span>}
      </div>
      <label className="settings-toggle">
        <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="settings-toggle-slider" />
      </label>
    </div>
  );
}

function Select({ value, options, onChange, label, description }) {
  return (
    <div className="settings-row">
      <div className="settings-row-text">
        <span className="settings-row-label">{label}</span>
        {description && <span className="settings-row-desc">{description}</span>}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="settings-select"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

export default function Settings() {
  const { section } = useParams();
  const navigate = useNavigate();
  const currentSection = section || 'account';
  const { settings, updateKey, removeBlockedUser, resetToDefaults } = useSettings();
  const { users, getUserById } = useData();
  const { user } = useAuth();
  const blockedIds = settings.blocking?.blockedUserIds || [];
  const blockedUsers = blockedIds.map(id => ({ id, ...getUserById(id) })).filter(u => u.name);

  const set = (sect, key, value) => updateKey(sect, key, value);

  return (
    <>
      <TopBar />
      <div className="settings-layout">
        <aside className="settings-sidebar">
          <Link to="/" className="settings-back">← Volver</Link>
          <h2 className="settings-sidebar-title">Configuración</h2>
          <nav className="settings-nav">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                to={`/settings/${s.id}`}
                className={`settings-nav-item ${currentSection === s.id ? 'active' : ''}`}
              >
                <span className="settings-nav-icon">{s.icon}</span>
                {s.label}
              </Link>
            ))}
          </nav>
          <button type="button" className="settings-reset" onClick={resetToDefaults}>
            Restablecer todo a predeterminado
          </button>
        </aside>
        <main className="settings-main">
          <div className="settings-panel">
            {currentSection === 'account' && (
              <>
                <h3>Cuenta</h3>
                <Toggle
                  label="Mostrar correo en el perfil"
                  description="Otros usuarios podrán ver tu correo en tu perfil."
                  checked={settings.account?.showEmailInProfile}
                  onChange={(v) => set('account', 'showEmailInProfile', v)}
                />
              </>
            )}

            {currentSection === 'privacy' && (
              <>
                <h3>Privacidad</h3>
                <Select
                  label="Quién puede ver tus publicaciones"
                  description="Visibilidad por defecto de nuevas publicaciones."
                  value={settings.privacy?.whoCanSeePosts || 'friends'}
                  options={OPTIONS.whoCanSeePlusEveryone}
                  onChange={(v) => set('privacy', 'whoCanSeePosts', v)}
                />
                <Select
                  label="Quién puede enviarte solicitudes de amistad"
                  value={settings.privacy?.whoCanSendFriendRequests || 'everyone'}
                  options={OPTIONS.friendRequests}
                  onChange={(v) => set('privacy', 'whoCanSendFriendRequests', v)}
                />
                <Select
                  label="Quién puede buscarte por correo"
                  value={settings.privacy?.whoCanLookUpByEmail || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('privacy', 'whoCanLookUpByEmail', v)}
                />
                <Select
                  label="Quién puede buscarte por teléfono"
                  value={settings.privacy?.whoCanLookUpByPhone || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('privacy', 'whoCanLookUpByPhone', v)}
                />
                <Select
                  label="Quién puede ver tu lista de amigos"
                  value={settings.privacy?.whoCanSeeFriendsList || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('privacy', 'whoCanSeeFriendsList', v)}
                />
                <Select
                  label="Quién puede ver a quién sigues"
                  value={settings.privacy?.whoCanSeeFollowing || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('privacy', 'whoCanSeeFollowing', v)}
                />
                <Select
                  label="Quién puede ver tu cumpleaños"
                  value={settings.privacy?.whoCanSeeBirthday || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('privacy', 'whoCanSeeBirthday', v)}
                />
                <Select
                  label="Quién puede publicar en tu biografía"
                  value={settings.privacy?.whoCanPostOnTimeline || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('privacy', 'whoCanPostOnTimeline', v)}
                />
              </>
            )}

            {currentSection === 'security' && (
              <>
                <h3>Seguridad e inicio de sesión</h3>
                <Toggle
                  label="Alertas de inicio de sesión"
                  description="Recibir notificación cuando alguien inicie sesión en tu cuenta desde un dispositivo nuevo."
                  checked={settings.security?.loginAlerts}
                  onChange={(v) => set('security', 'loginAlerts', v)}
                />
                <Toggle
                  label="Autenticación en dos pasos"
                  description="Añade una capa extra de seguridad a tu cuenta."
                  checked={settings.security?.twoFactorEnabled}
                  onChange={(v) => set('security', 'twoFactorEnabled', v)}
                />
                <Toggle
                  label="Guardar información de inicio de sesión"
                  description="Mantener la sesión iniciada en este navegador."
                  checked={settings.security?.saveLoginInfo}
                  onChange={(v) => set('security', 'saveLoginInfo', v)}
                />
                <Toggle
                  label="Alertas de inicios de sesión no reconocidos"
                  description="Avisos cuando se detecte un inicio de sesión desde un lugar o dispositivo nuevo."
                  checked={settings.security?.unrecognizedLoginAlerts}
                  onChange={(v) => set('security', 'unrecognizedLoginAlerts', v)}
                />
              </>
            )}

            {currentSection === 'notifications' && (
              <>
                <h3>Notificaciones</h3>
                <Toggle
                  label="Notificaciones push"
                  description="Recibir notificaciones en el navegador."
                  checked={settings.notifications?.pushEnabled}
                  onChange={(v) => set('notifications', 'pushEnabled', v)}
                />
                <Toggle
                  label="Notificaciones por correo"
                  description="Recibir resúmenes y avisos por email."
                  checked={settings.notifications?.emailNotifications}
                  onChange={(v) => set('notifications', 'emailNotifications', v)}
                />
                <Toggle label="Publicaciones" checked={settings.notifications?.postNotifications} onChange={(v) => set('notifications', 'postNotifications', v)} />
                <Toggle label="Comentarios" checked={settings.notifications?.commentNotifications} onChange={(v) => set('notifications', 'commentNotifications', v)} />
                <Toggle label="Me gusta" checked={settings.notifications?.likeNotifications} onChange={(v) => set('notifications', 'likeNotifications', v)} />
                <Toggle label="Menciones" checked={settings.notifications?.mentionNotifications} onChange={(v) => set('notifications', 'mentionNotifications', v)} />
                <Toggle label="Respuestas a historias" checked={settings.notifications?.storyReplies} onChange={(v) => set('notifications', 'storyReplies', v)} />
                <Toggle label="Sonido en notificaciones" checked={settings.notifications?.soundEnabled} onChange={(v) => set('notifications', 'soundEnabled', v)} />
              </>
            )}

            {currentSection === 'blocking' && (
              <>
                <h3>Bloqueos</h3>
                <p className="settings-desc">Usuarios bloqueados. No podrán ver tu perfil ni interactuar contigo.</p>
                <div className="settings-blocked-list">
                  {blockedUsers.length === 0 ? (
                    <p className="settings-empty">No tienes a nadie bloqueado.</p>
                  ) : (
                    blockedUsers.map((u) => (
                      <div key={u.id} className="settings-blocked-item">
                        <span>{u.name}</span>
                        <button type="button" onClick={() => removeBlockedUser(u.id)}>Desbloquear</button>
                      </div>
                    ))
                  )}
                </div>
                <p className="settings-desc">Para bloquear a alguien, ve a su perfil y usa la opción "Bloquear".</p>
              </>
            )}

            {currentSection === 'language' && (
              <>
                <h3>Idioma y región</h3>
                <Select
                  label="Idioma"
                  value={settings.language?.language || 'es'}
                  options={OPTIONS.languages}
                  onChange={(v) => set('language', 'language', v)}
                />
                <Select
                  label="Formato de fecha"
                  value={settings.language?.dateFormat || 'DD/MM/YYYY'}
                  options={OPTIONS.dateFormats}
                  onChange={(v) => set('language', 'dateFormat', v)}
                />
                <div className="settings-row">
                  <div className="settings-row-text">
                    <span className="settings-row-label">Zona horaria</span>
                  </div>
                  <input
                    type="text"
                    className="settings-input"
                    value={settings.language?.timezone || 'Europe/Madrid'}
                    onChange={(e) => set('language', 'timezone', e.target.value)}
                  />
                </div>
                <div className="settings-row">
                  <div className="settings-row-text">
                    <span className="settings-row-label">Moneda</span>
                  </div>
                  <input
                    type="text"
                    className="settings-input"
                    value={settings.language?.currency || 'EUR'}
                    onChange={(e) => set('language', 'currency', e.target.value)}
                  />
                </div>
              </>
            )}

            {currentSection === 'timeline' && (
              <>
                <h3>Cronología y etiquetado</h3>
                <Select
                  label="Quién puede ver publicaciones en las que te etiquetaron"
                  value={settings.timeline?.whoCanSeeTaggedPosts || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('timeline', 'whoCanSeeTaggedPosts', v)}
                />
                <Toggle
                  label="Revisar etiquetas antes de que aparezcan"
                  description="Aprobar las etiquetas que te añadan antes de que se muestren."
                  checked={settings.timeline?.reviewTagsBeforeAppearing}
                  onChange={(v) => set('timeline', 'reviewTagsBeforeAppearing', v)}
                />
                <Select
                  label="Quién puede ver publicaciones en las que te etiquetaron en tu cronología"
                  value={settings.timeline?.whoCanSeePostsYoureTaggedIn || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('timeline', 'whoCanSeePostsYoureTaggedIn', v)}
                />
              </>
            )}

            {currentSection === 'stories' && (
              <>
                <h3>Historias</h3>
                <Select
                  label="Quién puede ver tus historias"
                  value={settings.stories?.whoCanSeeStories || 'friends'}
                  options={OPTIONS.whoCanSeePlusEveryone}
                  onChange={(v) => set('stories', 'whoCanSeeStories', v)}
                />
                <Select
                  label="Quién puede responder a tus historias"
                  value={settings.stories?.allowReplies || 'friends'}
                  options={OPTIONS.whoCanSee}
                  onChange={(v) => set('stories', 'allowReplies', v)}
                />
                <Toggle
                  label="Guardar historias en la cronología"
                  description="Las historias se archivan en tu perfil."
                  checked={settings.stories?.saveToTimeline}
                  onChange={(v) => set('stories', 'saveToTimeline', v)}
                />
              </>
            )}

            {currentSection === 'face' && (
              <>
                <h3>Reconocimiento facial</h3>
                <p className="settings-desc">Esta función es solo local. No se comparten datos con terceros.</p>
                <Toggle
                  label="Usar reconocimiento facial"
                  description="Sugerencias de etiquetado y alertas cuando aparezcas en fotos (solo en esta app)."
                  checked={settings.faceRecognition?.enabled}
                  onChange={(v) => set('faceRecognition', 'enabled', v)}
                />
              </>
            )}

            {currentSection === 'ads' && (
              <>
                <h3>Preferencias de publicidad</h3>
                <p className="settings-desc">Estas opciones son solo locales. No hay publicidad de terceros ni vinculación con Meta.</p>
                <Toggle
                  label="Temas de anuncios permitidos"
                  description="Incluir anuncios según tus intereses (solo en esta app)."
                  checked={settings.ads?.adTopicsAllowed}
                  onChange={(v) => set('ads', 'adTopicsAllowed', v)}
                />
                <Toggle
                  label="Anuncios según tu actividad en la app"
                  checked={settings.ads?.showAdsBasedOnActivity}
                  onChange={(v) => set('ads', 'showAdsBasedOnActivity', v)}
                />
                <Toggle
                  label="Anuncios según datos de socios"
                  description="No se comparten datos con socios externos."
                  checked={settings.ads?.showAdsBasedOnPartnerData}
                  onChange={(v) => set('ads', 'showAdsBasedOnPartnerData', v)}
                />
              </>
            )}

            {currentSection === 'accessibility' && (
              <>
                <h3>Accesibilidad</h3>
                <Toggle
                  label="Reducir movimiento"
                  description="Minimizar animaciones y transiciones."
                  checked={settings.accessibility?.reducedMotion}
                  onChange={(v) => set('accessibility', 'reducedMotion', v)}
                />
                <Toggle
                  label="Alto contraste"
                  checked={settings.accessibility?.highContrast}
                  onChange={(v) => set('accessibility', 'highContrast', v)}
                />
                <Toggle
                  label="Optimizado para lectores de pantalla"
                  checked={settings.accessibility?.screenReaderOptimized}
                  onChange={(v) => set('accessibility', 'screenReaderOptimized', v)}
                />
              </>
            )}

            {currentSection === 'sessions' && (
              <>
                <h3>Dónde has iniciado sesión</h3>
                <p className="settings-desc">Dispositivos donde tu sesión está activa.</p>
                <div className="settings-session-item">
                  <span className="settings-session-icon">💻</span>
                  <div>
                    <strong>Este dispositivo</strong>
                    <p className="settings-row-desc">Sesión actual</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </>
  );
}

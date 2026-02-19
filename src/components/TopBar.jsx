import { Link, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import './TopBar.css';

export default function TopBar() {
  const { user, logout } = useAuth();
  const {
    users,
    getUserById,
    getNotifications,
    getUnreadNotificationCount,
    markNotificationRead,
  } = useData();
  const displayUser = user ? { ...user, avatar: getUserById(user.id)?.avatar ?? user.avatar_url ?? user.avatar } : null;
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  const notifications = user ? getNotifications(user.id) : [];
  const unreadCount = user ? getUnreadNotificationCount(user.id) : 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const otherUsers = users.filter(u => u.id !== user?.id);
  const searchResults = searchQuery.trim().length >= 1
    ? otherUsers.filter(u =>
        (u.name || '').toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const openNotifications = () => {
    setShowNotifications((v) => !v);
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  };

  const handleNotificationClick = (n) => {
    markNotificationRead(user.id, n.id);
    setShowNotifications(false);
    if (n.type === 'friend_request') navigate('/friends');
  };

  const handleSelectUser = (u) => {
    setSearchQuery('');
    setShowResults(false);
    navigate(`/profile/${u.id}`);
  };

  return (
    <header className="topbar">
      <Link to="/" className="topbar-logo">
        <span className="topbar-logo-heart">❤️</span>
        Parejas
      </Link>
      <div className="topbar-search" ref={searchRef}>
        <span className="topbar-search-icon">🔍</span>
        <input
          type="text"
          placeholder="Buscar personas"
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setShowResults(true); }}
          onFocus={() => searchQuery && setShowResults(true)}
          aria-autocomplete="list"
          aria-expanded={showResults && searchResults.length > 0}
        />
        {showResults && searchQuery.trim() && (
          <div className="topbar-search-results">
            {searchResults.length === 0 ? (
              <div className="topbar-search-item topbar-search-empty">Nadie con ese nombre</div>
            ) : (
              searchResults.map((u) => (
                <button
                  type="button"
                  key={u.id}
                  className="topbar-search-item"
                  onClick={() => handleSelectUser(u)}
                >
                  {u.avatar ? (
                    <img src={u.avatar} alt="" className="topbar-search-avatar" />
                  ) : (
                    <span className="topbar-search-avatar topbar-search-avatar-initial">{u.name?.charAt(0) || '?'}</span>
                  )}
                  <span className="topbar-search-name">{u.name || 'Sin nombre'}</span>
                  {u.age != null && <span className="topbar-search-age">{u.age} años</span>}
                </button>
              ))
            )}
          </div>
        )}
      </div>
      <nav className="topbar-nav">
        <Link to="/" className="topbar-icon" title="Descubrir">💕</Link>
        <Link to="/friends" className="topbar-icon" title="Matches">💝</Link>
        <Link to="/messages" className="topbar-icon" title="Mensajes">💬</Link>
        <div className="topbar-notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="topbar-icon topbar-icon-notif"
            onClick={openNotifications}
            title="Notificaciones"
            aria-label="Notificaciones"
          >
            🔔
            {unreadCount > 0 && <span className="topbar-notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
          </button>
          {showNotifications && (
            <div className="topbar-notif-dropdown">
              <div className="topbar-notif-header">Notificaciones</div>
              {notifications.length === 0 ? (
                <div className="topbar-notif-empty">No tienes notificaciones nuevas</div>
              ) : (
                notifications.map((n) => (
                  <button
                    type="button"
                    key={n.id}
                    className={`topbar-notif-item ${n.read ? '' : 'topbar-notif-item-unread'}`}
                    onClick={() => handleNotificationClick(n)}
                  >
                    <span className="topbar-notif-icon">{n.type === 'friend_request' ? '💝' : '🔔'}</span>
                    <span className="topbar-notif-text">
                      {n.type === 'friend_request' && <><strong>{n.fromName}</strong> te envió una solicitud de amistad</>}
                    </span>
                  </button>
                ))
              )}
              {notifications.length > 0 && (
                <Link to="/friends" className="topbar-notif-footer" onClick={() => setShowNotifications(false)}>
                  Ver todas las solicitudes
                </Link>
              )}
            </div>
          )}
        </div>
        <Link to="/settings/account" className="topbar-icon" title="Configuración">⚙️</Link>
        <button type="button" className="topbar-icon" onClick={toggleTheme} title={dark ? 'Modo claro' : 'Modo oscuro'} aria-label="Tema">
          {dark ? '☀️' : '🌙'}
        </button>
      </nav>
      <div className="topbar-user">
        <Link to={`/profile/${displayUser?.id}`} className="topbar-avatar" title="Mi perfil">
          {displayUser?.avatar ? (
            <img src={displayUser.avatar} alt="" />
          ) : (
            <span>{displayUser?.name?.charAt(0) || '?'}</span>
          )}
        </Link>
        <button type="button" className="topbar-logout" onClick={handleLogout} title="Cerrar sesión">
          Salir
        </button>
      </div>
    </header>
  );
}

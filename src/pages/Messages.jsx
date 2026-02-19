import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useCall } from '../context/CallContext';
import './Messages.css';

function formatMessageTime(ts) {
  const d = new Date(ts);
  const now = Date.now();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = today.getTime() - 86400000;
  if (now - ts < 60000) return 'Ahora';
  if (now - ts < 3600000) return `Hace ${Math.floor((now - ts) / 60000)} min`;
  if (ts >= today.getTime()) return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  if (ts >= yesterday) return 'Ayer';
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

function Chat({ otherId }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    getUserById,
    getMessagesWith,
    sendMessage: doSendMessage,
    getFriendIds,
    markConversationRead,
  } = useData();
  const { startCall, canVideoCall, callError, setCallError } = useCall();
  const [text, setText] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [showInfoMenu, setShowInfoMenu] = useState(false);
  const messagesEndRef = useRef(null);
  const infoMenuRef = useRef(null);
  const actionTimeoutRef = useRef(null);
  const mountedRef = useRef(true);
  const other = getUserById(otherId);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    setShowInfoMenu(false);
  }, [otherId]);

  useEffect(() => {
    if (callError) {
      showActionMessage(callError);
      setCallError(null);
    }
  }, [callError, setCallError]);

  const showActionMessage = (msg) => {
    if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
    setActionMessage(msg);
    actionTimeoutRef.current = setTimeout(() => {
      actionTimeoutRef.current = null;
      if (mountedRef.current) setActionMessage('');
    }, 2500);
  };

  const handleCall = () => {
    setShowInfoMenu(false);
    showActionMessage('Llamada de voz: función próximamente.');
  };
  const handleVideoCall = () => {
    setShowInfoMenu(false);
    if (canVideoCall) {
      setCallError?.(null);
      startCall(otherId, other?.name || 'Usuario');
    } else {
      showActionMessage('Videollamada requiere Supabase. Configura .env para usarla.');
    }
  };
  const toggleInfoMenu = (e) => {
    e.stopPropagation();
    setShowInfoMenu((v) => !v);
  };
  const isFriend = getFriendIds(user?.id || '').includes(otherId);
  const msgs = getMessagesWith(user?.id, otherId) || [];

  useEffect(() => {
    if (user?.id && otherId) markConversationRead(user.id, otherId);
  }, [user?.id, otherId, markConversationRead]);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [msgs.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !user || !isFriend) return;
    await doSendMessage(user.id, otherId, text.trim());
    setText('');
  };

  if (!user) return null;

  return (
    <div className="messenger-chat">
      <header className="messenger-chat-header">
        <button type="button" className="messenger-back" onClick={() => navigate('/messages')} aria-label="Volver">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        </button>
        <Link to={`/profile/${otherId}`} className="messenger-chat-user">
          <span className="messenger-chat-avatar">
            {other.avatar ? <img src={other.avatar} alt="" /> : other.name.charAt(0)}
          </span>
          <div className="messenger-chat-meta">
            <span className="messenger-chat-name">{other.name}</span>
            <span className="messenger-chat-status">En Messenger</span>
          </div>
        </Link>
        <div className="messenger-chat-actions">
          <button type="button" className="messenger-header-btn" title="Llamada" aria-label="Llamada" onClick={handleCall}>
            <svg className="messenger-header-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
            </svg>
          </button>
          <button type="button" className="messenger-header-btn" title="Videollamada" aria-label="Videollamada" onClick={handleVideoCall}>
            <svg className="messenger-header-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
          </button>
          <div className="messenger-info-wrap" ref={infoMenuRef}>
            <button type="button" className="messenger-header-btn" title="Opciones e información" aria-label="Opciones" aria-expanded={showInfoMenu} onClick={toggleInfoMenu}>
              <svg className="messenger-header-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
              </svg>
            </button>
            {showInfoMenu && (
              <div className="messenger-info-menu">
                <Link
                  to={`/profile/${otherId}`}
                  className="messenger-info-menu-item"
                  onClick={() => setShowInfoMenu(false)}
                >
                  <span className="messenger-info-menu-icon">👤</span>
                  Ver perfil de {other.name}
                </Link>
                <button type="button" className="messenger-info-menu-item" onClick={handleCall}>
                  <span className="messenger-info-menu-icon">📞</span>
                  Llamar
                </button>
                <button type="button" className="messenger-info-menu-item" onClick={handleVideoCall}>
                  <span className="messenger-info-menu-icon">📹</span>
                  Videollamada
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {actionMessage && (
        <div className="messenger-action-toast" role="status">
          {actionMessage}
        </div>
      )}

      {!isFriend ? (
        <div className="messenger-not-friend">
          <p>Tienes que ser amigo o amiga de <strong>{other.name}</strong> para enviar mensajes.</p>
          <Link to={`/profile/${otherId}`} className="messenger-btn-link">Ver perfil</Link>
        </div>
      ) : (
        <>
          <div className="messenger-list">
            {msgs.map((m) => (
              <div
                key={m.id}
                className={`messenger-bubble ${m.fromId === user.id ? 'messenger-bubble-me' : 'messenger-bubble-them'}`}
              >
                <span className="messenger-bubble-text">{m.text}</span>
                <span className="messenger-bubble-time">{formatMessageTime(m.timestamp)}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="messenger-seen">
            {msgs.length > 0 && msgs[msgs.length - 1]?.fromId === otherId && (
              <span className="messenger-seen-text">Visto</span>
            )}
          </div>
          <form onSubmit={handleSend} className="messenger-form">
            <input
              type="text"
              placeholder="Escribe un mensaje..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="messenger-input"
            />
            <button type="submit" className="messenger-send" disabled={!text.trim()} title="Enviar">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default function Messages() {
  const { id: chatUserId } = useParams();
  const { user } = useAuth();
  const {
    getConversationsSorted,
    getUserById,
    getMessagesWith,
    getFriendIds,
    getUnreadCount,
    getTotalUnread,
    readVersion,
  } = useData();
  const [search, setSearch] = useState('');
  const conversations = getConversationsSorted(user?.id) || [];
  void readVersion;
  const filtered = search.trim()
    ? conversations.filter(c => {
        const u = getUserById(c.otherId);
        return u.name.toLowerCase().includes(search.toLowerCase());
      })
    : conversations;

  return (
    <>
      <TopBar />
      <div className="messenger-layout">
        <aside className="messenger-sidebar">
          <div className="messenger-sidebar-header">
            <h2 className="messenger-sidebar-title">Messenger</h2>
            <Link to="/friends" className="messenger-new-chat" title="Nueva conversación">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>
              <span>Nueva conversación</span>
            </Link>
          </div>
          <div className="messenger-search-wrap">
            <span className="messenger-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Buscar en Messenger"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="messenger-search"
            />
          </div>
          {getTotalUnread(user?.id) > 0 && (
            <div className="messenger-unread-all">
              <span>{getTotalUnread(user?.id)} mensaje{getTotalUnread(user?.id) !== 1 ? 's' : ''} sin leer</span>
            </div>
          )}
          {filtered.length === 0 ? (
            <div className="messenger-empty">
              <p>No hay conversaciones.</p>
              <p className="messenger-empty-hint">Añade amigos y empieza a chatear desde <Link to="/friends">Amigos</Link>.</p>
            </div>
          ) : (
            <ul className="messenger-conv-list">
              {filtered.map(({ otherId, lastMessage, lastTime }) => {
                const u = getUserById(otherId);
                const unread = getUnreadCount(user?.id, otherId);
                return (
                  <li key={otherId}>
                    <Link
                      to={`/messages/${otherId}`}
                      className={`messenger-conv-item ${chatUserId === otherId ? 'active' : ''}`}
                    >
                      <span className="messenger-conv-avatar">
                        {u.avatar ? <img src={u.avatar} alt="" /> : u.name.charAt(0)}
                      </span>
                      <div className="messenger-conv-info">
                        <span className="messenger-conv-name">{u.name}</span>
                        <span className="messenger-conv-preview">
                          {lastMessage ? (lastMessage.slice(0, 35) + (lastMessage.length > 35 ? '…' : '')) : 'Sin mensajes'}
                        </span>
                      </div>
                      <div className="messenger-conv-meta">
                        {lastTime > 0 && <span className="messenger-conv-time">{formatMessageTime(lastTime)}</span>}
                        {unread > 0 && <span className="messenger-conv-badge">{unread > 99 ? '99+' : unread}</span>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
        <main className="messenger-main">
          {chatUserId ? (
            <Chat otherId={chatUserId} />
          ) : (
            <div className="messenger-welcome">
              <div className="messenger-welcome-icon">
                <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor" className="messenger-logo-svg"><path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.11 7.24L2 22l5.32-3.21A9.88 9.88 0 0012 21.4c5.64 0 10-4.13 10-9.7S17.64 2 12 2zm0 17.45a7.7 7.7 0 01-4.07-1.16l-.3-.18-2.76 1.66.51-2.2-.24-.25a7.68 7.68 0 01-1.14-9.72c2.24-2.67 5.58-4.17 9.2-4.17 2.85 0 5.44 1.1 7.4 2.89a7.65 7.65 0 012.27 5.43c0 4.57-3.69 8.55-8 8.55z"/></svg>
              </div>
              <h3>Messenger</h3>
              <p>Envía y recibe mensajes sin salir de la app.</p>
              <p className="messenger-welcome-hint">Elige una conversación o <Link to="/friends">inicia una con un amigo</Link>.</p>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

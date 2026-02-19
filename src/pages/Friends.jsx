import { Link } from 'react-router-dom';
import TopBar from '../components/TopBar';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useSupabase } from '../lib/supabase';
import './Friends.css';

export default function Friends() {
  const { user } = useAuth();
  const {
    users,
    getPendingReceived,
    getPendingSent,
    getFriendIds,
    getRequestFromTo,
    getUserById,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
  } = useData();

  const received = getPendingReceived(user?.id) || [];
  const sent = getPendingSent(user?.id) || [];
  const friendIds = getFriendIds(user?.id) || [];

  const otherUserIds = useSupabase && user && users
    ? users
        .map((u) => u.id)
        .filter((id) => id !== user.id && !friendIds.includes(id) && !sent.some((r) => r.toId === id) && !received.some((r) => r.fromId === id))
    : [];

  return (
    <>
      <TopBar />
      <div className="friends-layout">
        <main className="friends-main">
          <h1 className="friends-title">Amigos</h1>

          {received.length > 0 && (
            <section className="friends-section">
              <h2>Solicitudes recibidas</h2>
              <ul className="friends-list">
                {received.map((req) => {
                  const from = getUserById(req.fromId);
                  return (
                    <li key={req.id} className="friends-list-item">
                      <Link to={`/profile/${req.fromId}`} className="friends-item-avatar">
                        {from.avatar ? <img src={from.avatar} alt="" /> : from.name.charAt(0)}
                      </Link>
                      <div className="friends-item-info">
                        <Link to={`/profile/${req.fromId}`} className="friends-item-name">{from.name}</Link>
                        <div className="friends-item-actions">
                          <button type="button" className="friends-btn friends-btn-accept" onClick={() => acceptFriendRequest(req.id)}>
                            Aceptar
                          </button>
                          <button type="button" className="friends-btn friends-btn-decline" onClick={() => declineFriendRequest(req.id)}>
                            Rechazar
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {sent.length > 0 && (
            <section className="friends-section">
              <h2>Solicitudes enviadas</h2>
              <ul className="friends-list">
                {sent.map((req) => {
                  const to = getUserById(req.toId);
                  return (
                    <li key={req.id} className="friends-list-item">
                      <Link to={`/profile/${req.toId}`} className="friends-item-avatar">
                        {to.avatar ? <img src={to.avatar} alt="" /> : to.name.charAt(0)}
                      </Link>
                      <div className="friends-item-info">
                        <Link to={`/profile/${req.toId}`} className="friends-item-name">{to.name}</Link>
                        <span className="friends-pending-label">Solicitud enviada</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {otherUserIds.length > 0 && (
            <section className="friends-section">
              <h2>Otros usuarios</h2>
              <p className="friends-section-desc">Cuentas reales con las que puedes conectar.</p>
              <ul className="friends-list">
                {otherUserIds.map((otherId) => {
                  const other = getUserById(otherId);
                  const alreadySent = getRequestFromTo(user?.id, otherId);
                  return (
                    <li key={otherId} className="friends-list-item">
                      <Link to={`/profile/${otherId}`} className="friends-item-avatar">
                        {other.avatar ? <img src={other.avatar} alt="" /> : other.name.charAt(0)}
                      </Link>
                      <div className="friends-item-info">
                        <Link to={`/profile/${otherId}`} className="friends-item-name">{other.name}</Link>
                        {alreadySent ? (
                          <span className="friends-pending-label">Solicitud enviada</span>
                        ) : (
                          <button type="button" className="friends-btn friends-btn-accept" onClick={() => sendFriendRequest(user.id, otherId)}>
                            Añadir como amigo
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="friends-section">
            <h2>Mis amigos ({friendIds.length})</h2>
            {friendIds.length === 0 ? (
              <p className="friends-empty">Aún no tienes amigos. Visita perfiles y envía solicitudes.</p>
            ) : (
              <ul className="friends-list">
                {friendIds.map((friendId) => {
                  const friend = getUserById(friendId);
                  return (
                    <li key={friendId} className="friends-list-item">
                      <Link to={`/profile/${friendId}`} className="friends-item-avatar">
                        {friend.avatar ? <img src={friend.avatar} alt="" /> : friend.name.charAt(0)}
                      </Link>
                      <div className="friends-item-info">
                        <Link to={`/profile/${friendId}`} className="friends-item-name">{friend.name}</Link>
                        <Link to={`/messages/${friendId}`} className="friends-btn friends-btn-msg">Enviar mensaje</Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      </div>
    </>
  );
}

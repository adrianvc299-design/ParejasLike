import { useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import Post from '../components/Post';
import './Profile.css';

function IcebreakersSection({
  profileUserId,
  isOwnProfile,
  icebreakers,
  setIcebreakers,
  ICEBREAKER_QUESTIONS,
  getIcebreakerComments,
  addIcebreakerComment,
  currentUser,
}) {
  const [commentTexts, setCommentTexts] = useState({});

  const chosenIds = icebreakers.map((ib) => ib.questionId);
  const availableQuestions = ICEBREAKER_QUESTIONS.filter((q) => !chosenIds.includes(q.id));

  const handleSaveSlot = (index, questionId, questionText, answer) => {
    const next = [...icebreakers];
    next[index] = { questionId, questionText, answer: answer.trim() };
    setIcebreakers(profileUserId, next);
  };

  const handleAddQuestion = (index, questionId) => {
    const q = ICEBREAKER_QUESTIONS.find((x) => x.id === questionId);
    if (!q) return;
    const next = [...icebreakers];
    next[index] = { questionId, questionText: q.text, answer: '' };
    setIcebreakers(profileUserId, next);
  };

  const handleComment = (e, questionId) => {
    e.preventDefault();
    const text = (commentTexts[questionId] || '').trim();
    if (!text || !currentUser) return;
    addIcebreakerComment(profileUserId, questionId, currentUser.id, currentUser.name, text);
    setCommentTexts((prev) => ({ ...prev, [questionId]: '' }));
  };

  return (
    <div className="icebreakers-section">
      <h2 className="icebreakers-title">Preguntas Rompe-hielo</h2>
      <p className="icebreakers-desc">
        {isOwnProfile
          ? 'Elige hasta 3 preguntas y respóndelas para que otros puedan conocerte y comentar.'
          : 'Sus respuestas para romper el hielo. ¡Comenta y empieza la conversación!'}
      </p>
      {!isOwnProfile && icebreakers.length === 0 && (
        <p className="icebreakers-empty">Aún no ha respondido ninguna pregunta rompe-hielo.</p>
      )}
      <div className="icebreakers-grid">
        {[0, 1, 2].map((index) => {
          const item = icebreakers[index];
          if (isOwnProfile) {
            return (
              <div key={index} className="icebreaker-card icebreaker-card-edit">
                <label className="icebreaker-label">Pregunta {index + 1}</label>
                <select
                  className="icebreaker-select"
                  value={item?.questionId || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      const next = icebreakers.filter((_, i) => i !== index);
                      setIcebreakers(profileUserId, next);
                      return;
                    }
                    handleAddQuestion(index, val);
                  }}
                >
                  <option value="">Elige una pregunta...</option>
                  {ICEBREAKER_QUESTIONS.filter(
                    (q) => q.id === item?.questionId || !chosenIds.includes(q.id)
                  ).map((q) => (
                    <option key={q.id} value={q.id}>{q.text}</option>
                  ))}
                </select>
                {item && (
                  <textarea
                    className="icebreaker-answer-input"
                    placeholder="Tu respuesta..."
                    value={item.answer}
                    onChange={(e) => {
                      const next = [...icebreakers];
                      next[index] = { ...item, answer: e.target.value };
                      setIcebreakers(profileUserId, next);
                    }}
                    onBlur={() => item && handleSaveSlot(index, item.questionId, item.questionText, item.answer)}
                    rows={3}
                  />
                )}
              </div>
            );
          }
          if (!item) return null;
          const comments = getIcebreakerComments(profileUserId, item.questionId);
          return (
            <div key={index} className="icebreaker-card">
              <p className="icebreaker-question">{item.questionText}</p>
              <p className="icebreaker-answer">{item.answer || '—'}</p>
              <div className="icebreaker-comments">
                {comments.length > 0 && (
                  <ul className="icebreaker-comments-list">
                    {comments.map((c) => (
                      <li key={c.id} className="icebreaker-comment">
                        <strong>{c.fromName}</strong> {c.text}
                      </li>
                    ))}
                  </ul>
                )}
                {currentUser && !(currentUser.id === profileUserId) && (
                  <form
                    className="icebreaker-comment-form"
                    onSubmit={(e) => handleComment(e, item.questionId)}
                  >
                    <input
                      type="text"
                      placeholder="Escribe un comentario..."
                      value={commentTexts[item.questionId] || ''}
                      onChange={(e) =>
                        setCommentTexts((prev) => ({ ...prev, [item.questionId]: e.target.value }))
                      }
                    />
                    <button type="submit">Comentar</button>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getUserById,
    posts,
    getPostsCountByUser,
    areFriends,
    getPendingReceived,
    getPendingSent,
    getRequestFromTo,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    ICEBREAKER_QUESTIONS,
    getIcebreakers,
    setIcebreakers,
    getIcebreakerComments,
    addIcebreakerComment,
    updateUserAvatar,
    getProfileGallery,
    addProfilePhoto,
    removeProfilePhoto,
  } = useData();
  const { user } = useAuth();
  const avatarInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const { settings, addBlockedUser, removeBlockedUser } = useSettings();
  const profileUser = getUserById(id);
  const userPosts = posts.filter(p => id != null && String(p.userId) === String(id));
  const isBlocked = (settings.blocking?.blockedUserIds || []).includes(id);
  const isOwnProfile = user?.id === id;
  const friends = areFriends(user?.id, id);
  const receivedFromThem = (getPendingReceived(user?.id) || []).find(r => r.fromId === id);
  const sentToThem = getRequestFromTo(user?.id, id);
  const icebreakers = getIcebreakers(id);

  const handleBlock = () => {
    addBlockedUser(id);
    navigate('/');
  };
  const handleUnblock = () => {
    removeBlockedUser(id);
  };
  const handleAddFriend = () => {
    sendFriendRequest(user.id, id);
  };
  const handleAccept = () => {
    if (receivedFromThem) acceptFriendRequest(receivedFromThem.id);
  };
  const handleDecline = () => {
    if (receivedFromThem) declineFriendRequest(receivedFromThem.id);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || !user || id !== user.id) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateUserAvatar(user.id, reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGalleryAdd = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || !user || id !== user.id) return;
    const reader = new FileReader();
    reader.onload = () => {
      addProfilePhoto(user.id, reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const galleryPhotos = getProfileGallery(id);

  return (
    <>
      <TopBar />
      <div className="profile-layout">
        <div className="profile-cover"></div>
        <div className="profile-info">
          <div className="profile-avatar-wrap">
            {profileUser.avatar ? (
              <img src={profileUser.avatar} alt={profileUser.name} className="profile-avatar-img" />
            ) : (
              <div className="profile-avatar">{profileUser.name.charAt(0)}</div>
            )}
            {isOwnProfile && (
              <>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="profile-photo-input"
                  onChange={handleAvatarChange}
                  aria-label="Cambiar foto de perfil"
                />
                <button
                  type="button"
                  className="profile-avatar-change"
                  onClick={() => avatarInputRef.current?.click()}
                >
                  Cambiar foto
                </button>
              </>
            )}
          </div>
          <h1 className="profile-name">{profileUser.name}</h1>
          {profileUser.bio && <p className="profile-bio">{profileUser.bio}</p>}
          <div className="profile-stats">
            <span><strong>{getPostsCountByUser(id)}</strong> publicaciones</span>
            <span><strong>{galleryPhotos.length}</strong> fotos</span>
          </div>
          {isOwnProfile && (
            <Link to="/settings/account" className="profile-edit">Editar perfil</Link>
          )}
          {!isOwnProfile && !isBlocked && (
            <div className="profile-actions-row">
              {friends ? (
                <>
                  <Link to={`/messages/${id}`} className="profile-btn profile-btn-msg">Enviar mensaje</Link>
                  <button type="button" className="profile-block" onClick={handleBlock}>Bloquear</button>
                </>
              ) : receivedFromThem ? (
                <>
                  <button type="button" className="profile-btn profile-btn-accept" onClick={handleAccept}>Aceptar solicitud</button>
                  <button type="button" className="profile-btn profile-btn-decline" onClick={handleDecline}>Rechazar</button>
                  <button type="button" className="profile-block" onClick={handleBlock}>Bloquear</button>
                </>
              ) : sentToThem ? (
                <>
                  <span className="profile-pending-badge">Solicitud enviada</span>
                  <button type="button" className="profile-block" onClick={handleBlock}>Bloquear</button>
                </>
              ) : (
                <>
                  <button type="button" className="profile-btn profile-btn-friend" onClick={handleAddFriend}>Añadir como amigo</button>
                  <button type="button" className="profile-block" onClick={handleBlock}>Bloquear</button>
                </>
              )}
            </div>
          )}
          {!isOwnProfile && isBlocked && (
            <button type="button" className="profile-unblock" onClick={handleUnblock}>Desbloquear</button>
          )}
        </div>
        <div className="profile-gallery-section">
          <h2 className="profile-gallery-title">
            {isOwnProfile ? 'Mi galería' : 'Galería'}
          </h2>
          <div className="profile-gallery-grid">
            {galleryPhotos.map((photo) => (
              <div key={photo.id} className="profile-gallery-item">
                <img src={photo.url} alt="" />
                {isOwnProfile && (
                  <button
                    type="button"
                    className="profile-gallery-remove"
                    onClick={() => removeProfilePhoto(id, photo.id)}
                    title="Eliminar foto"
                    aria-label="Eliminar foto"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {isOwnProfile && (
              <label className="profile-gallery-add">
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  className="profile-photo-input"
                  onChange={handleGalleryAdd}
                />
                <span className="profile-gallery-add-inner">+ Añadir foto</span>
              </label>
            )}
          </div>
          {!isOwnProfile && galleryPhotos.length === 0 && (
            <p className="profile-gallery-empty">Aún no hay fotos en la galería.</p>
          )}
        </div>
        <IcebreakersSection
          profileUserId={id}
          isOwnProfile={isOwnProfile}
          icebreakers={icebreakers}
          setIcebreakers={setIcebreakers}
          ICEBREAKER_QUESTIONS={ICEBREAKER_QUESTIONS}
          getIcebreakerComments={getIcebreakerComments}
          addIcebreakerComment={addIcebreakerComment}
          currentUser={user}
        />
        <div className="profile-feed">
          <h2>Publicaciones</h2>
          {userPosts.length === 0 ? (
            <p className="profile-empty">No hay publicaciones aún.</p>
          ) : (
            userPosts.map((post) => <Post key={post.id} post={post} />)
          )}
        </div>
      </div>
    </>
  );
}

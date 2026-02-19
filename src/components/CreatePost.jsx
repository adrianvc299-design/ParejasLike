import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import './CreatePost.css';

export default function CreatePost() {
  const [text, setText] = useState('');
  const { user } = useAuth();
  const { addPost, getUserById } = useData();
  const displayUser = user ? { ...user, avatar: getUserById(user.id)?.avatar ?? user.avatar_url ?? user.avatar } : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    addPost(user.id, text.trim());
    setText('');
  };

  return (
    <div className="create-post">
      <div className="create-post-avatar">
        {displayUser?.avatar ? (
          <img src={displayUser.avatar} alt="" />
        ) : (
          displayUser?.name?.charAt(0) || '?'
        )}
      </div>
      <form onSubmit={handleSubmit} className="create-post-form">
        <input
          type="text"
          placeholder="Comparte algo con tu pareja ideal..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="create-post-input"
        />
        <div className="create-post-actions">
          <span className="create-post-option" title="Foto">📷 Foto</span>
          <span className="create-post-option" title="Video">🎬 Video</span>
          <span className="create-post-option" title="Sentimiento">😊 Sentimiento</span>
          <button type="submit" className="create-post-submit" disabled={!text.trim()}>
            Publicar
          </button>
        </div>
      </form>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import './Post.css';

export default function Post({ post }) {
  const { user } = useAuth();
  const { getUserById, toggleLike, isLiked } = useData();
  const author = getUserById(post.userId);
  const liked = user && isLiked(post.id, user.id);
  const [heartFilled, setHeartFilled] = useState(liked);
  useEffect(() => { setHeartFilled(liked); }, [liked]);

  const handleHeart = () => {
    if (user) {
      toggleLike(post.id, user.id);
      setHeartFilled(!heartFilled);
    }
  };

  const photoUrl = author.avatar || null;

  return (
    <article className="post post-card">
      <Link to={`/profile/${post.userId}`} className="post-card-photo-wrap">
        {photoUrl ? (
          <img src={photoUrl} alt={author.name} className="post-card-photo" />
        ) : (
          <div className="post-card-photo post-card-photo-placeholder">
            <span className="post-card-photo-initial">{author.name.charAt(0)}</span>
          </div>
        )}
      </Link>
      <div className="post-card-info">
        <Link to={`/profile/${post.userId}`} className="post-card-name">{author.name}</Link>
        {author.age != null && (
          <span className="post-card-age">{author.age} años</span>
        )}
        <button
          type="button"
          className={`post-card-heart ${heartFilled || liked ? 'post-card-heart-active' : ''}`}
          onClick={handleHeart}
          title="Me gusta"
          aria-label="Me gusta"
        >
          {heartFilled || liked ? '❤️' : '🤍'}
        </button>
      </div>
    </article>
  );
}

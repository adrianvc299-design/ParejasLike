import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import './Sidebar.css';

export default function Sidebar() {
  const { user } = useAuth();
  const { getUserById } = useData();
  const displayUser = user ? { ...user, avatar: getUserById(user.id)?.avatar ?? user.avatar_url ?? user.avatar } : null;

  return (
    <aside className="sidebar">
      <Link to={`/profile/${displayUser?.id}`} className="sidebar-item">
        <span className="sidebar-avatar">
          {displayUser?.avatar ? (
            <img src={displayUser.avatar} alt="" />
          ) : (
            displayUser?.name?.charAt(0) || '?'
          )}
        </span>
        <span>Mi perfil</span>
      </Link>
      <Link to="/" className="sidebar-item">
        <span className="sidebar-icon">💕</span>
        <span>Descubrir</span>
      </Link>
      <Link to="/friends" className="sidebar-item">
        <span className="sidebar-icon">💝</span>
        <span>Matches</span>
      </Link>
      <Link to="/messages" className="sidebar-item">
        <span className="sidebar-icon">💬</span>
        <span>Mensajes</span>
      </Link>
    </aside>
  );
}

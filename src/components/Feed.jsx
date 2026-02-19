import CreatePost from './CreatePost';
import Post from './Post';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

export default function Feed() {
  const { posts } = useData();
  const { user } = useAuth();
  const { settings } = useSettings();
  const blockedIds = settings.blocking?.blockedUserIds || [];
  const filteredPosts = user
    ? posts.filter((p) => !blockedIds.includes(p.userId))
    : posts;

  return (
    <div className="feed">
      <CreatePost />
      {        filteredPosts.length === 0 ? (
        <p className="feed-empty">No hay perfiles que mostrar ahora. ¡Completa tu perfil para que te descubran!</p>
      ) : (
        filteredPosts.map((post) => <Post key={post.id} post={post} />)
      )}
    </div>
  );
}

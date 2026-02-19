import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, useSupabase } from '../lib/supabase';
import {
  getStoredUsers,
  getStoredPosts,
  getStoredLikes,
  getStoredComments,
  getStoredFriendRequests,
  getStoredFriends,
  getStoredMessages,
  getStoredLastRead,
  setStoredLastRead,
  getStoredNotificationRead,
  setStoredNotificationRead,
  getStoredIcebreakers,
  getStoredIcebreakerComments,
  getStoredProfileAvatars,
  setStoredProfileAvatar,
  getStoredProfileGallery,
  setStoredProfileGallery,
  ICEBREAKER_QUESTIONS,
  initialUsers,
  initialPosts,
} from '../data/mockData';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

function initStorage() {
  if (!localStorage.getItem('social_users')) localStorage.setItem('social_users', JSON.stringify(initialUsers));
  if (!localStorage.getItem('social_posts')) localStorage.setItem('social_posts', JSON.stringify(initialPosts));
  if (!localStorage.getItem('social_likes')) localStorage.setItem('social_likes', JSON.stringify({}));
  if (!localStorage.getItem('social_comments')) localStorage.setItem('social_comments', JSON.stringify({}));
  if (!localStorage.getItem('social_friend_requests')) localStorage.setItem('social_friend_requests', JSON.stringify([]));
  if (!localStorage.getItem('social_friends')) localStorage.setItem('social_friends', JSON.stringify([]));
  if (!localStorage.getItem('social_messages')) localStorage.setItem('social_messages', JSON.stringify([]));
  if (!localStorage.getItem('social_icebreakers')) localStorage.setItem('social_icebreakers', JSON.stringify({}));
  if (!localStorage.getItem('social_icebreaker_comments')) localStorage.setItem('social_icebreaker_comments', JSON.stringify({}));
  if (!localStorage.getItem('social_profile_avatars')) localStorage.setItem('social_profile_avatars', JSON.stringify({}));
  if (!localStorage.getItem('social_profile_gallery')) localStorage.setItem('social_profile_gallery', JSON.stringify({}));
}

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState({});
  const [comments, setComments] = useState({});
  const [friendRequests, setFriendRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [messages, setMessages] = useState([]);
  const [icebreakersByUser, setIcebreakersByUser] = useState({});
  const [icebreakerComments, setIcebreakerComments] = useState({});
  const [profileGallery, setProfileGallery] = useState({});
  const [readVersion, setReadVersion] = useState(0);

  const load = useCallback(async () => {
    if (useSupabase && supabase) {
      try {
        const [profilesRes, postsRes, likesRes, commentsRes, reqRes, friendsRes, msgRes] = await Promise.allSettled([
          supabase.from('profiles').select('id, name, avatar_url, bio, age, settings, gallery'),
          supabase.from('posts').select('id, user_id, text, created_at').order('created_at', { ascending: false }),
          supabase.from('likes').select('post_id, user_id'),
          supabase.from('comments').select('id, post_id, user_id, user_name, text, created_at'),
          supabase.from('friend_requests').select('id, from_id, to_id, created_at').eq('status', 'pending'),
          supabase.from('friends').select('user_id, friend_id'),
          supabase.from('messages').select('id, from_id, to_id, text, created_at').order('created_at', { ascending: true }),
        ]);
        const data = (r) => r.status === 'fulfilled' && r.value?.data;
        if (data(profilesRes)) {
          const profiles = profilesRes.value.data;
          setUsers(profiles.map(p => ({
            ...p,
            avatar: p.avatar_url,
            age: p.age,
            settings: p.settings,
          })));
          const galleryByUser = {};
          profiles.forEach(p => {
            if (Array.isArray(p.gallery) && p.gallery.length) galleryByUser[p.id] = p.gallery;
          });
          setProfileGallery(prev => ({ ...prev, ...galleryByUser }));
        }
        if (data(postsRes)) {
          setPosts(postsRes.value.data.map(p => ({
            id: p.id,
            userId: p.user_id,
            text: p.text,
            timestamp: new Date(p.created_at).getTime(),
          })));
        }
        if (data(likesRes)) {
          const likeMap = {};
          likesRes.value.data.forEach(l => { likeMap[`${l.post_id}_${l.user_id}`] = true; });
          setLikes(likeMap);
        }
        if (data(commentsRes)) {
          const commentMap = {};
          commentsRes.value.data.forEach(c => {
            if (!commentMap[c.post_id]) commentMap[c.post_id] = [];
            commentMap[c.post_id].push({
              id: c.id,
              userId: c.user_id,
              userName: c.user_name,
              text: c.text,
              timestamp: new Date(c.created_at).getTime(),
            });
          });
          setComments(commentMap);
        }
        if (data(reqRes)) {
          setFriendRequests(reqRes.value.data.map(r => ({
            id: r.id,
            fromId: r.from_id,
            toId: r.to_id,
            createdAt: new Date(r.created_at).getTime(),
          })));
        } else setFriendRequests([]);
        if (data(friendsRes)) {
          setFriends(friendsRes.value.data.map(f => ({ userId: f.user_id, friendId: f.friend_id })));
        } else setFriends([]);
        if (data(msgRes)) {
          setMessages(msgRes.value.data.map(m => ({
            id: m.id,
            fromId: m.from_id,
            toId: m.to_id,
            text: m.text,
            timestamp: new Date(m.created_at).getTime(),
          })));
        } else setMessages([]);
      } catch (_) {
        setFriendRequests([]);
        setFriends([]);
        setMessages([]);
      }
      return;
    }
    initStorage();
    const storedUsers = getStoredUsers();
    const avatarOverrides = getStoredProfileAvatars();
    setUsers(storedUsers.map(u => ({ ...u, avatar: avatarOverrides[u.id] ?? u.avatar ?? u.avatar_url })));
    setPosts(getStoredPosts().sort((a, b) => b.timestamp - a.timestamp));
    setLikes(getStoredLikes());
    setComments(getStoredComments());
    setFriendRequests(getStoredFriendRequests());
    setFriends(getStoredFriends());
    setMessages(getStoredMessages());
    setIcebreakersByUser(getStoredIcebreakers());
    setIcebreakerComments(getStoredIcebreakerComments());
    setProfileGallery(getStoredProfileGallery());
  }, []);

  useEffect(() => { load(); }, [load]);

  // Supabase Realtime: nuevos mensajes
  useEffect(() => {
    if (!useSupabase || !supabase) return;
    const channel = supabase
      .channel('messages-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const m = payload.new;
        setMessages(prev => [...prev, {
          id: m.id,
          fromId: m.from_id,
          toId: m.to_id,
          text: m.text,
          timestamp: new Date(m.created_at).getTime(),
        }]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // Supabase Realtime: nuevas solicitudes de amistad (disparador de notificación para el destinatario)
  useEffect(() => {
    if (!useSupabase || !supabase || !user?.id) return;
    const channel = supabase
      .channel('friend_requests-incoming')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'friend_requests', filter: `to_id=eq.${user.id}` },
        (payload) => {
          const r = payload.new;
          const newReq = {
            id: r.id,
            fromId: r.from_id,
            toId: r.to_id,
            createdAt: new Date(r.created_at).getTime(),
          };
          setFriendRequests(prev => [...prev, newReq]);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              new Notification('Parejas Like', {
                body: 'Tienes una nueva solicitud de amistad',
                icon: '/vite.svg',
              });
            } catch (_) {}
          }
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id]);

  const getUserById = (id) => {
    const u = users.find(u => u.id === id);
    return u ? { name: u.name, avatar: u.avatar_url ?? u.avatar, bio: u.bio, age: u.age } : { name: 'Usuario', avatar: null, bio: null, age: null };
  };

  const addPost = async (userId, text) => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('posts').insert({ user_id: userId, text }).select('id, user_id, text, created_at').single();
      if (error) return null;
      const newPost = {
        id: data.id,
        userId: data.user_id,
        text: data.text,
        timestamp: new Date(data.created_at).getTime(),
      };
      setPosts(prev => [newPost, ...prev]);
      return newPost;
    }
    const newPost = {
      id: 'p' + Date.now(),
      userId,
      text,
      timestamp: Date.now(),
    };
    const next = [newPost, ...posts];
    setPosts(next);
    localStorage.setItem('social_posts', JSON.stringify(next));
    return newPost;
  };

  const toggleLike = async (postId, userId) => {
    if (useSupabase && supabase) {
      const key = `${postId}_${userId}`;
      const isLikedNow = likes[key];
      if (isLikedNow) {
        await supabase.from('likes').delete().match({ post_id: postId, user_id: userId });
        setLikes(prev => { const n = { ...prev }; delete n[key]; return n; });
      } else {
        await supabase.from('likes').insert({ post_id: postId, user_id: userId });
        setLikes(prev => ({ ...prev, [key]: true }));
      }
      return;
    }
    const key = `${postId}_${userId}`;
    const next = { ...likes };
    if (next[key]) delete next[key];
    else next[key] = true;
    setLikes(next);
    localStorage.setItem('social_likes', JSON.stringify(next));
  };

  const getLikesCount = (postId) => Object.keys(likes).filter(k => k.startsWith(postId + '_')).length;
  const isLiked = (postId, userId) => !!likes[`${postId}_${userId}`];

  const addComment = async (postId, userId, userName, text) => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('comments').insert({ post_id: postId, user_id: userId, user_name: userName, text }).select('id, created_at').single();
      if (error) return;
      const newComment = {
        id: data.id,
        userId,
        userName,
        text,
        timestamp: new Date(data.created_at).getTime(),
      };
      setComments(prev => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment],
      }));
      return;
    }
    const list = comments[postId] || [];
    const newComment = { id: 'c' + Date.now(), userId, userName, text, timestamp: Date.now() };
    const next = { ...comments, [postId]: [...list, newComment] };
    setComments(next);
    localStorage.setItem('social_comments', JSON.stringify(next));
  };

  const getComments = (postId) => comments[postId] || [];

  // --- Preguntas rompe-hielo ---
  const getIcebreakers = (userId) => icebreakersByUser[userId] || [];
  const setIcebreakers = (userId, list) => {
    const next = { ...icebreakersByUser, [userId]: list.slice(0, 3) };
    setIcebreakersByUser(next);
    localStorage.setItem('social_icebreakers', JSON.stringify(next));
  };
  const commentKey = (targetUserId, questionId) => `${targetUserId}_${questionId}`;
  const getIcebreakerComments = (targetUserId, questionId) => icebreakerComments[commentKey(targetUserId, questionId)] || [];
  const addIcebreakerComment = (targetUserId, questionId, fromId, fromName, text) => {
    const key = commentKey(targetUserId, questionId);
    const list = icebreakerComments[key] || [];
    const newComment = { id: 'ibc' + Date.now(), fromId, fromName, text, timestamp: Date.now() };
    const next = { ...icebreakerComments, [key]: [...list, newComment] };
    setIcebreakerComments(next);
    localStorage.setItem('social_icebreaker_comments', JSON.stringify(next));
  };

  // --- Foto de perfil y galería ---
  const updateUserAvatar = async (userId, url) => {
    if (useSupabase && supabase) {
      const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId);
      if (!error) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, avatar: url, avatar_url: url } : u));
      }
      return;
    }
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, avatar: url } : u));
    setStoredProfileAvatar(userId, url);
  };

  const getProfileGalleryList = (userId) => profileGallery[userId] || [];
  const addProfilePhoto = async (userId, url) => {
    const list = getProfileGalleryList(userId);
    const newPhoto = { id: 'ph' + Date.now(), url };
    const updated = [...list, newPhoto];
    if (useSupabase && supabase) {
      const { error } = await supabase.from('profiles').update({ gallery: updated }).eq('id', userId);
      if (!error) {
        setProfileGallery(prev => ({ ...prev, [userId]: updated }));
      }
      return;
    }
    setProfileGallery(prev => ({ ...prev, [userId]: updated }));
    setStoredProfileGallery(userId, updated);
  };
  const removeProfilePhoto = async (userId, photoId) => {
    const list = getProfileGalleryList(userId).filter(p => p.id !== photoId);
    if (useSupabase && supabase) {
      const { error } = await supabase.from('profiles').update({ gallery: list }).eq('id', userId);
      if (!error) {
        setProfileGallery(prev => ({ ...prev, [userId]: list }));
      }
      return;
    }
    setProfileGallery(prev => ({ ...prev, [userId]: list }));
    setStoredProfileGallery(userId, list);
  };

  // --- Amigos y solicitudes ---
  const getPendingReceived = (userId) => friendRequests.filter(r => r.toId === userId);
  const getPendingSent = (userId) => friendRequests.filter(r => r.fromId === userId);
  const getRequestFromTo = (fromId, toId) => friendRequests.find(r => r.fromId === fromId && r.toId === toId);
  const areFriends = (userId, otherId) => friends.some(f => (f.userId === userId && f.friendId === otherId) || (f.userId === otherId && f.friendId === userId));
  const getFriendIds = (userId) => friends.filter(f => f.userId === userId).map(f => f.friendId);

  const sendFriendRequest = async (fromId, toId) => {
    if (getRequestFromTo(fromId, toId) || areFriends(fromId, toId)) return false;
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('friend_requests').insert({ from_id: fromId, to_id: toId, status: 'pending' }).select('id, from_id, to_id, created_at').single();
      if (error) return false;
      setFriendRequests(prev => [...prev, { id: data.id, fromId: data.from_id, toId: data.to_id, createdAt: new Date(data.created_at).getTime() }]);
      return true;
    }
    const newReq = { id: 'fr' + Date.now(), fromId, toId, createdAt: Date.now() };
    setFriendRequests(prev => [...prev, newReq]);
    localStorage.setItem('social_friend_requests', JSON.stringify([...friendRequests, newReq]));
    return true;
  };

  const acceptFriendRequest = async (requestId) => {
    const req = friendRequests.find(r => r.id === requestId);
    if (!req) return;
    if (useSupabase && supabase) {
      await supabase.from('friend_requests').update({ status: 'accepted' }).eq('id', requestId);
      await supabase.from('friends').insert([{ user_id: req.fromId, friend_id: req.toId }, { user_id: req.toId, friend_id: req.fromId }]);
      setFriendRequests(prev => prev.filter(r => r.id !== requestId));
      setFriends(prev => [...prev, { userId: req.fromId, friendId: req.toId }, { userId: req.toId, friendId: req.fromId }]);
      return;
    }
    setFriendRequests(prev => prev.filter(r => r.id !== requestId));
    const nextFriends = [...friends, { userId: req.fromId, friendId: req.toId }, { userId: req.toId, friendId: req.fromId }];
    setFriends(nextFriends);
    localStorage.setItem('social_friend_requests', JSON.stringify(friendRequests.filter(r => r.id !== requestId)));
    localStorage.setItem('social_friends', JSON.stringify(nextFriends));
  };

  const declineFriendRequest = async (requestId) => {
    if (useSupabase && supabase) {
      await supabase.from('friend_requests').update({ status: 'declined' }).eq('id', requestId);
    }
    setFriendRequests(prev => prev.filter(r => r.id !== requestId));
    localStorage.setItem('social_friend_requests', JSON.stringify(friendRequests.filter(r => r.id !== requestId)));
  };

  // --- Notificaciones (solicitudes recibidas, etc.) ---
  const getNotifications = useCallback((userId) => {
    if (!userId) return [];
    const received = getPendingReceived(userId);
    const readIds = getStoredNotificationRead(userId);
    return received.map(r => ({
      id: `fr_${r.id}`,
      type: 'friend_request',
      requestId: r.id,
      fromId: r.fromId,
      fromName: getUserById(r.fromId)?.name || 'Alguien',
      read: readIds.includes(`fr_${r.id}`),
      createdAt: r.createdAt,
    })).sort((a, b) => b.createdAt - a.createdAt);
  }, [friendRequests, users]);

  const getUnreadNotificationCount = useCallback((userId) => {
    return getNotifications(userId).filter(n => !n.read).length;
  }, [getNotifications]);

  const markNotificationRead = useCallback((userId, notificationId) => {
    setStoredNotificationRead(userId, notificationId);
    setReadVersion(v => v + 1);
  }, []);

  // --- Mensajes ---
  const getMessagesWith = (userId, otherId) =>
    messages
      .filter(m => (m.fromId === userId && m.toId === otherId) || (m.fromId === otherId && m.toId === userId))
      .sort((a, b) => a.timestamp - b.timestamp);

  const getConversations = (userId) => {
    const ids = new Set();
    messages.forEach(m => {
      if (m.fromId === userId) ids.add(m.toId);
      if (m.toId === userId) ids.add(m.fromId);
    });
    return [...ids];
  };

  const getConversationsSorted = (userId) => {
    const ids = getConversations(userId);
    const friendIds = getFriendIds(userId) || [];
    const all = [...new Set([...ids, ...friendIds])];
    return all.map(otherId => {
      const msgs = getMessagesWith(userId, otherId);
      const last = msgs[msgs.length - 1];
      return { otherId, lastMessage: last?.text, lastTime: last?.timestamp ?? 0 };
    }).sort((a, b) => b.lastTime - a.lastTime);
  };

  const getUnreadCount = (userId, otherId) => {
    const lastRead = getStoredLastRead(userId)[otherId] || 0;
    return messages.filter(m => m.fromId === otherId && m.toId === userId && m.timestamp > lastRead).length;
  };

  const getTotalUnread = (userId) => {
    const lastRead = getStoredLastRead(userId);
    return messages.filter(m => m.toId === userId && m.timestamp > (lastRead[m.fromId] || 0)).length;
  };

  const markConversationRead = useCallback((userId, otherId) => {
    setStoredLastRead(userId, otherId, Date.now());
    setReadVersion(v => v + 1);
  }, []);

  const sendMessage = async (fromId, toId, text) => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('messages').insert({ from_id: fromId, to_id: toId, text }).select('id, from_id, to_id, text, created_at').single();
      if (error) return;
      setMessages(prev => [...prev, { id: data.id, fromId: data.from_id, toId: data.to_id, text: data.text, timestamp: new Date(data.created_at).getTime() }]);
      return;
    }
    const newMsg = { id: 'm' + Date.now(), fromId, toId, text, timestamp: Date.now() };
    const next = [...messages, newMsg];
    setMessages(next);
    localStorage.setItem('social_messages', JSON.stringify(next));
  };

  const getPostsCountByUser = (userId) =>
    userId == null ? 0 : posts.filter(p => String(p.userId) === String(userId)).length;

  return (
    <DataContext.Provider value={{
      users,
      posts,
      getUserById,
      getPostsCountByUser,
      addPost,
      toggleLike,
      getLikesCount,
      isLiked,
      addComment,
      getComments,
      ICEBREAKER_QUESTIONS,
      getIcebreakers,
      setIcebreakers,
      getIcebreakerComments,
      addIcebreakerComment,
      updateUserAvatar,
      getProfileGallery: getProfileGalleryList,
      addProfilePhoto,
      removeProfilePhoto,
      refresh: load,
      friendRequests,
      friends,
      messages,
      getPendingReceived,
      getPendingSent,
      getRequestFromTo,
      areFriends,
      getFriendIds,
      sendFriendRequest,
      acceptFriendRequest,
      declineFriendRequest,
      getNotifications,
      getUnreadNotificationCount,
      markNotificationRead,
      getMessagesWith,
      getConversations,
      getConversationsSorted,
      getUnreadCount,
      getTotalUnread,
      markConversationRead,
      sendMessage,
      readVersion,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}

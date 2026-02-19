import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, useSupabase } from '../lib/supabase';

const AuthContext = createContext(null);

function getLocalUser() {
  try {
    const stored = localStorage.getItem('social_current_user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function setLocalUser(user) {
  if (user) localStorage.setItem('social_current_user', JSON.stringify(user));
  else localStorage.removeItem('social_current_user');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getLocalUser);

  // Supabase: escuchar cambios de sesión y cargar perfil
  useEffect(() => {
    if (!useSupabase || !supabase) {
      const stored = localStorage.getItem('social_current_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (_) {}
      }
      return;
    }

    const fetchUserWithProfile = async (authUser) => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, name, avatar_url, bio, age, settings, gallery')
        .eq('id', authUser.id)
        .single();
      const userData = {
        id: authUser.id,
        name: profile?.name ?? authUser.email?.split('@')[0] ?? 'Usuario',
        email: authUser.email,
        avatar_url: profile?.avatar_url,
        avatar: profile?.avatar_url,
        bio: profile?.bio,
        age: profile?.age ?? null,
        settings: profile?.settings ?? {},
        gallery: Array.isArray(profile?.gallery) ? profile.gallery : [],
      };
      setUser(userData);
      setLocalUser(userData);
    };

    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchUserWithProfile(session.user);
      } else {
        setUser(null);
        setLocalUser(null);
      }
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchUserWithProfile(session.user);
      } else {
        setUser(null);
        setLocalUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return false;
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, name, avatar_url, bio, age, settings, gallery')
        .eq('id', data.user.id)
        .single();
      const userData = {
        id: data.user.id,
        name: profile?.name ?? data.user.email?.split('@')[0] ?? 'Usuario',
        email: data.user.email,
        avatar_url: profile?.avatar_url,
        avatar: profile?.avatar_url,
        bio: profile?.bio,
        age: profile?.age ?? null,
        settings: profile?.settings ?? {},
        gallery: Array.isArray(profile?.gallery) ? profile.gallery : [],
      };
      setUser(userData);
      setLocalUser(userData);
      return true;
    }
    const users = JSON.parse(localStorage.getItem('social_users') || '[]');
    const found = users.find(u => u.email === email && u.password === password);
    if (found) {
      const { password: _, ...userWithoutPassword } = found;
      setUser(userWithoutPassword);
      setLocalUser(userWithoutPassword);
      return true;
    }
    return false;
  };

  const register = async (name, email, password) => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
      if (error) return { success: false };
      if (data.user) {
        await supabase.from('profiles').upsert({ id: data.user.id, name }, { onConflict: 'id' });
        if (data.session) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('id, name, avatar_url, bio, age, settings, gallery')
            .eq('id', data.user.id)
            .single();
          const userData = {
            id: data.user.id,
            name: profile?.name ?? name,
            email: data.user.email,
            avatar_url: profile?.avatar_url,
            avatar: profile?.avatar_url,
            bio: profile?.bio,
            age: profile?.age ?? null,
            settings: profile?.settings ?? {},
            gallery: Array.isArray(profile?.gallery) ? profile.gallery : [],
          };
          setUser(userData);
          setLocalUser(userData);
          return { success: true };
        }
        return { success: true, needEmailConfirm: true };
      }
      return { success: false };
    }
    const users = JSON.parse(localStorage.getItem('social_users') || '[]');
    if (users.some(u => u.email === email)) return false;
    const newUser = {
      id: String(Date.now()),
      name,
      email,
      password,
      avatar: null,
    };
    users.push(newUser);
    localStorage.setItem('social_users', JSON.stringify(users));
    const { password: _, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword);
    setLocalUser(userWithoutPassword);
    return { success: true };
  };

  const logout = async () => {
    if (useSupabase && supabase) await supabase.auth.signOut();
    setUser(null);
    setLocalUser(null);
  };

  const resetPasswordRequest = async (email) => {
    if (!useSupabase || !supabase) return { ok: false, error: 'No configurado' };
    const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : '';
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const updatePassword = async (newPassword) => {
    if (!useSupabase || !supabase) return { ok: false, error: 'No configurado' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, resetPasswordRequest, updatePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

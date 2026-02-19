import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { supabase, useSupabase } from '../lib/supabase';

const STORAGE_KEY = 'social_settings';

const defaults = {
  // Cuenta
  account: {
    showEmailInProfile: false,
  },
  // Privacidad
  privacy: {
    whoCanSeePosts: 'friends',           // 'public' | 'friends' | 'only_me'
    whoCanSendFriendRequests: 'everyone', // 'everyone' | 'friends_of_friends'
    whoCanLookUpByEmail: 'friends',      // 'everyone' | 'friends' | 'only_me' | 'no_one'
    whoCanLookUpByPhone: 'friends',
    whoCanSeeFriendsList: 'friends',
    whoCanSeeFollowing: 'friends',
    whoCanSeeBirthday: 'friends',
    whoCanPostOnTimeline: 'friends',      // 'everyone' | 'friends' | 'only_me' | 'no_one'
  },
  // Seguridad
  security: {
    loginAlerts: true,
    twoFactorEnabled: false,
    saveLoginInfo: true,
    unrecognizedLoginAlerts: true,
  },
  // Notificaciones
  notifications: {
    pushEnabled: true,
    emailNotifications: true,
    postNotifications: true,
    commentNotifications: true,
    likeNotifications: true,
    mentionNotifications: true,
    storyReplies: true,
    soundEnabled: true,
  },
  // Bloqueos
  blocking: {
    blockedUserIds: [],
    blockedAppIds: [],
    blockedPageIds: [],
  },
  // Idioma y región
  language: {
    language: 'es',
    dateFormat: 'DD/MM/YYYY',
    timezone: 'Europe/Madrid',
    currency: 'EUR',
  },
  // Cronología y etiquetado
  timeline: {
    whoCanSeeTaggedPosts: 'friends',
    reviewTagsBeforeAppearing: true,
    whoCanSeePostsYoureTaggedIn: 'friends',
  },
  // Historias
  stories: {
    whoCanSeeStories: 'friends',  // 'public' | 'friends' | 'only_me' | 'custom'
    allowReplies: 'friends',
    saveToTimeline: true,
  },
  // Reconocimiento facial (simulado, sin Meta)
  faceRecognition: {
    enabled: false,
  },
  // Publicidad (solo preferencias locales, sin Meta)
  ads: {
    adTopicsAllowed: true,
    showAdsBasedOnActivity: true,
    showAdsBasedOnPartnerData: false,
  },
  // Accesibilidad
  accessibility: {
    reducedMotion: false,
    highContrast: false,
    screenReaderOptimized: false,
  },
  // Sesiones / Dónde has iniciado sesión
  sessions: {
    currentDevice: { id: 'current', name: 'Este dispositivo', lastActive: null },
  },
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(defaults));
    const saved = JSON.parse(raw);
    return { ...JSON.parse(JSON.stringify(defaults)), ...saved };
  } catch {
    return JSON.parse(JSON.stringify(defaults));
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (_) {}
}

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);
  const { user } = useAuth();
  const hasLoadedFromProfile = useRef(false);

  // Cargar configuración desde el perfil de Supabase al iniciar sesión
  useEffect(() => {
    if (!useSupabase || !supabase || !user?.id || !user?.settings || hasLoadedFromProfile.current) return;
    if (typeof user.settings === 'object' && Object.keys(user.settings).length >= 0) {
      setSettings(prev => ({ ...JSON.parse(JSON.stringify(defaults)), ...user.settings }));
      hasLoadedFromProfile.current = true;
    }
  }, [user?.id, user?.settings]);

  useEffect(() => {
    if (!user?.id) hasLoadedFromProfile.current = false;
  }, [user?.id]);

  // Persistir: localStorage siempre; Supabase perfil si está autenticado
  useEffect(() => {
    saveSettings(settings);
    if (useSupabase && supabase && user?.id) {
      supabase.from('profiles').update({ settings }).eq('id', user.id).then(() => {});
    }
  }, [settings, user?.id]);

  const updateSection = useCallback((section, data) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], ...data },
    }));
  }, []);

  const updateKey = useCallback((section, key, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
  }, []);

  const addBlockedUser = useCallback((userId) => {
    setSettings(prev => ({
      ...prev,
      blocking: {
        ...prev.blocking,
        blockedUserIds: prev.blocking.blockedUserIds.includes(userId)
          ? prev.blocking.blockedUserIds
          : [...prev.blocking.blockedUserIds, userId],
      },
    }));
  }, []);

  const removeBlockedUser = useCallback((userId) => {
    setSettings(prev => ({
      ...prev,
      blocking: {
        ...prev.blocking,
        blockedUserIds: prev.blocking.blockedUserIds.filter(id => id !== userId),
      },
    }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setSettings(JSON.parse(JSON.stringify(defaults)));
  }, []);

  return (
    <SettingsContext.Provider value={{
      settings,
      updateSection,
      updateKey,
      addBlockedUser,
      removeBlockedUser,
      resetToDefaults,
      defaults,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}

export { defaults as defaultSettings };

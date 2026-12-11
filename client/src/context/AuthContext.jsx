import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI, toolsAPI, userAPI } from '../services/api';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [siteConfig, setSiteConfig] = useState({
    site: {
      siteName: 'UtilityHub',
      tagline: 'Fast, private everyday tools for images, PDFs, QR codes, and developers.',
      adsEnabled: false,
      allowRegistrations: true,
      announcementBanner: '',
    },
    disabledSlugs: [],
  });
  const { setTheme } = useTheme();

  const loadPublicConfig = useCallback(async () => {
    try {
      const { data } = await toolsAPI.getConfig();
      if (data?.success) {
        setSiteConfig({
          site: data.site || siteConfig.site,
          disabledSlugs: data.disabledSlugs || [],
        });
      }
    } catch {
      // Backend offline fallback: all client-side tools remain fully usable
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authAPI.me();
      if (data?.success && data.user) {
        setUser(data.user);
        if (data.user.themePreference) {
          setTheme(data.user.themePreference);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
      localStorage.removeItem('uh_token');
    } finally {
      setLoading(false);
    }
  }, [setTheme]);

  useEffect(() => {
    loadPublicConfig();
    refreshUser();
  }, [loadPublicConfig, refreshUser]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    if (data.token) localStorage.setItem('uh_token', data.token);
    setUser(data.user);
    if (data.user?.themePreference) setTheme(data.user.themePreference);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    if (data.token) localStorage.setItem('uh_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Clear local session regardless of network state
    }
    localStorage.removeItem('uh_token');
    setUser(null);
  };

  const toggleFavourite = async (slug) => {
    if (!user) return false;
    const { data } = await userAPI.toggleFavourite(slug);
    if (data.success) {
      setUser((prev) => (prev ? { ...prev, favourites: data.favourites } : prev));
    }
    return data.isFavourite;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        siteConfig,
        refreshConfig: loadPublicConfig,
        refreshUser,
        login,
        register,
        logout,
        toggleFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

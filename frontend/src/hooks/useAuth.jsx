import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import {
  clearAuth,
  getAccessToken,
  getRefreshToken,
  getStoredSettings,
  getStoredUser,
  setStoredSettings,
  setStoredUser,
  setTokens,
} from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [settings, setSettings] = useState(getStoredSettings);
  const [stats, setStats] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const isAuthenticated = Boolean(getAccessToken() && user);

  const applySession = useCallback((data) => {
    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    setStoredUser(data.user);
    setUser(data.user);
    if (data.settings) {
      setStoredSettings(data.settings);
      setSettings(data.settings);
    }
    if (data.stats) setStats(data.stats);
      if (data.progress) setProgress(data.progress);
      if (data.economy) setProgress(data.economy);
    }, []);

  const refreshUser = useCallback(async () => {
    if (!getAccessToken() && !getRefreshToken()) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      if (!getAccessToken() && getRefreshToken()) {
        const data = await authService.refresh(getRefreshToken());
        applySession({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          user: data.user,
        });
      }
      const me = await authService.fetchMe();
      setUser(me.user);
      setStoredUser(me.user);
      setSettings(me.settings);
      setStoredSettings(me.settings);
      setStats(me.stats);
      setProgress(me.economy || me.progress);
      setError(null);
    } catch {
      clearAuth();
      setUser(null);
      setSettings(null);
      setStats(null);
      setProgress(null);
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (credentials) => {
      setError(null);
      setSuccess(null);
      setLoading(true);
      try {
        const data = await authService.login(credentials);
        applySession(data);
        const me = await authService.fetchMe();
        setUser(me.user);
        setStoredUser(me.user);
        setSettings(me.settings);
        setStats(me.stats);
        setProgress(me.economy || me.progress);
        setSuccess('Welcome back, adventurer!');
        return me.user;
      } catch (err) {
        const message = err.response?.data?.error || 'Login failed';
        setError(message);
        throw new Error(message);
      } finally {
        setLoading(false);
      }
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      setError(null);
      setSuccess(null);
      setLoading(true);
      try {
        const data = await authService.register(payload);
        applySession(data);
        setSuccess('Account created! Let the quest begin.');
        return data.user;
      } catch (err) {
        const message = err.response?.data?.error || 'Registration failed';
        setError(message);
        throw new Error(message);
      } finally {
        setLoading(false);
      }
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* ignore */
    }
    clearAuth();
    setUser(null);
    setSettings(null);
    setStats(null);
    setProgress(null);
  }, []);

  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      setStoredUser(next);
      return next;
    });
  }, []);

  const updateWallet = useCallback((wallet) => {
    if (!wallet) return;
    setProgress(wallet);
    updateUser({
      xp: wallet.xp,
      coins: wallet.coins,
      diamonds: wallet.diamonds,
      playerLevel: wallet.playerLevel,
      level: wallet.playerLevel,
    });
  }, [updateUser]);

  const value = useMemo(
    () => ({
      user,
      settings,
      stats,
      progress,
      loading,
      error,
      success,
      isAuthenticated,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
      updateWallet,
      setError,
      setSuccess,
      setSettings,
    }),
    [
      user,
      settings,
      stats,
      progress,
      loading,
      error,
      success,
      isAuthenticated,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
      updateWallet,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

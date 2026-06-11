import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GameCard from '../components/GameCard';
import Toggle from '../components/Toggle';
import Button from '../components/Button';
import AuthInput from '../components/auth/AuthInput';
import AuthAlert from '../components/auth/AuthAlert';
import { GAME_THEMES } from '../constants/themes';
import { useAuth } from '../hooks/useAuth';
import * as userService from '../services/userService';

function SettingsSection({ title, icon, children }) {
  return (
    <GameCard>
      <h2 className="font-display text-xl font-bold mb-6 flex items-center gap-2">
        <span>{icon}</span> {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </GameCard>
  );
}

const defaultSettings = {
  music: true,
  soundEffects: true,
  notifications: true,
  darkMode: true,
  theme: 'fantasy',
  brushSize: 4,
  highContrast: false,
  reducedMotion: false,
};

export default function SettingsPage() {
  const { user, settings: ctxSettings, setSettings, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [settings, setLocalSettings] = useState({ ...defaultSettings, ...ctxSettings });
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [deletePassword, setDeletePassword] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    userService.fetchSettings().then((s) => {
      setLocalSettings({ ...defaultSettings, ...s });
      setSettings(s);
    });
  }, [setSettings]);

  const persistSettings = async (patch) => {
    const next = { ...settings, ...patch };
    setLocalSettings(next);
    const saved = await userService.updateSettings(patch);
    setSettings(saved);
    setLocalSettings({ ...defaultSettings, ...saved });
    applyTheme(saved.theme);
  };

  const applyTheme = (themeId) => {
    const theme = GAME_THEMES.find((t) => t.id === themeId) || GAME_THEMES[0];
    document.documentElement.style.setProperty('--color-primary', theme.primary);
    document.documentElement.style.setProperty('--color-secondary', theme.secondary);
  };

  useEffect(() => {
    if (settings.theme) applyTheme(settings.theme);
  }, [settings.theme]);

  const handleSaveAccount = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const { user: updated } = await userService.updateProfile({ username, email });
      updateUser(updated);
      setMessage('Account updated!');
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      setError('New passwords do not match');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await userService.changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.new,
      });
      setMessage('Password updated. Please log in again.');
      setPasswords({ current: '', new: '', confirm: '' });
      setTimeout(() => logout().then(() => navigate('/login')), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Password change failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Delete your account permanently? This cannot be undone.')) return;
    setSaving(true);
    try {
      await userService.deleteAccount(deletePassword);
      await logout();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Deletion failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
      <h1 className="font-display text-3xl font-bold">
        <span className="text-gradient">Settings</span>
      </h1>

      <AuthAlert type="error" message={error} />
      <AuthAlert type="success" message={message} />

      <SettingsSection title="Account" icon="👤">
        <AuthInput label="Username" id="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <AuthInput label="Email" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button variant="primary" size="sm" loading={saving} onClick={handleSaveAccount}>
          Save Account
        </Button>

        <div className="pt-4 border-t border-white/5 space-y-3">
          <AuthInput
            label="Current Password"
            id="cur-pw"
            type="password"
            value={passwords.current}
            onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
          />
          <AuthInput
            label="New Password"
            id="new-pw"
            type="password"
            value={passwords.new}
            onChange={(e) => setPasswords((p) => ({ ...p, new: e.target.value }))}
          />
          <AuthInput
            label="Confirm New Password"
            id="conf-pw"
            type="password"
            value={passwords.confirm}
            onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
          />
          <Button variant="outline" size="sm" loading={saving} onClick={handleChangePassword}>
            Change Password
          </Button>
        </div>

        <div className="pt-4 border-t border-red-500/20 space-y-3">
          <AuthInput
            label="Confirm Password to Delete"
            id="del-pw"
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />
          <Button variant="ghost" size="sm" className="text-red-400 border border-red-500/30" loading={saving} onClick={handleDeleteAccount}>
            Delete Account
          </Button>
        </div>
      </SettingsSection>

      <SettingsSection title="Gameplay" icon="🎮">
        <Toggle label="Music" checked={settings.music} onChange={(v) => persistSettings({ music: v })} description="Epic adventure soundtrack" />
        <Toggle label="Sound Effects" checked={settings.soundEffects} onChange={(v) => persistSettings({ soundEffects: v })} description="Sketch & reward sounds" />
        <Toggle label="Notifications" checked={settings.notifications} onChange={(v) => persistSettings({ notifications: v })} description="Streaks & challenges" />
      </SettingsSection>

      <SettingsSection title="Appearance" icon="🎨">
        <Toggle label="Dark Mode" checked={settings.darkMode} onChange={(v) => persistSettings({ darkMode: v })} />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {GAME_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => persistSettings({ theme: theme.id })}
              className={`rounded-2xl p-3 border-2 text-left transition-all ${
                settings.theme === theme.id ? 'border-reward scale-105' : 'border-white/10 hover:border-primary/30'
              }`}
            >
              <div className="flex gap-1 mb-2">
                <span className="h-4 w-4 rounded-full" style={{ background: theme.primary }} />
                <span className="h-4 w-4 rounded-full" style={{ background: theme.secondary }} />
              </div>
              <span className="text-sm font-bold">{theme.name}</span>
            </button>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title="Accessibility" icon="♿">
        <div className="rounded-2xl bg-background/50 p-4">
          <label htmlFor="brush" className="font-semibold block mb-2">
            Brush Size — {settings.brushSize}px
          </label>
          <input
            id="brush"
            type="range"
            min="1"
            max="12"
            value={settings.brushSize}
            onChange={(e) => persistSettings({ brushSize: Number(e.target.value) })}
            className="w-full accent-primary"
          />
        </div>
        <Toggle label="High Contrast" checked={settings.highContrast} onChange={(v) => persistSettings({ highContrast: v })} />
        <Toggle label="Reduced Motion" checked={settings.reducedMotion} onChange={(v) => persistSettings({ reducedMotion: v })} />
      </SettingsSection>
    </div>
  );
}

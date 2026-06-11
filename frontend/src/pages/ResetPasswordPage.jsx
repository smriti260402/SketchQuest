import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/Button';
import AuthInput from '../components/auth/AuthInput';
import AuthAlert from '../components/auth/AuthAlert';
import * as authService from '../services/authService';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (!token) {
      setError('Invalid reset link');
      return;
    }

    setLoading(true);
    try {
      const data = await authService.resetPassword({ token, password });
      setSuccess(data.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto animate-slide-up">
      <div className="text-center mb-8">
        <span className="text-5xl block mb-4">🗝️</span>
        <h1 className="font-display text-3xl font-bold text-gradient">New Password</h1>
      </div>

      <div className="rounded-3xl border border-white/10 bg-card/90 p-8 card-glow space-y-5">
        <AuthAlert type="error" message={error} />
        <AuthAlert type="success" message={success} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthInput
            label="New Password"
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 8 characters"
          />
          <AuthInput
            label="Confirm Password"
            id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <Button type="submit" variant="reward" size="lg" className="w-full" loading={loading}>
            Reset Password
          </Button>
        </form>

        <Link to="/login" className="block text-center text-sm text-primary font-semibold">
          Login
        </Link>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import AuthInput from '../components/auth/AuthInput';
import AuthAlert from '../components/auth/AuthAlert';
import * as authService from '../services/authService';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [devLink, setDevLink] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setDevLink(null);
    try {
      const data = await authService.forgotPassword(email);
      setMessage(data.message);
      if (data.resetUrl) setDevLink(data.resetUrl);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto animate-slide-up">
      <div className="text-center mb-8">
        <span className="text-5xl block mb-4">🔮</span>
        <h1 className="font-display text-3xl font-bold text-gradient">Recover Your Quest</h1>
        <p className="text-text/50 mt-2">We&apos;ll send a magical reset link</p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-card/90 p-8 card-glow space-y-5">
        <AuthAlert type="error" message={error} />
        <AuthAlert type="success" message={message} />

        {devLink ? (
          <p className="text-xs text-text/40 break-all rounded-xl bg-background/50 p-3">
            Dev link: <a href={devLink} className="text-primary underline">{devLink}</a>
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-5">
          <AuthInput
            label="Email"
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="hero@quest.com"
          />
          <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
            Send Reset Link
          </Button>
        </form>

        <Link to="/login" className="block text-center text-sm text-primary font-semibold hover:underline">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import GameCard from '../components/GameCard';
import StatBadge from '../components/StatBadge';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import * as friendApi from '../services/friendService';

export default function FriendProfilePage() {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    friendApi.fetchFriendProfile(userId).then(setProfile).finally(() => setLoading(false));
  }, [userId]);

  const handleChallenge = async () => {
    try {
      const { challenge } = await friendApi.createChallenge(userId);
      setMessage(`Challenge sent! ${challenge.challengeCode}`);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to challenge');
    }
  };

  if (loading) return <LoadingSpinner message="Loading profile..." />;
  if (!profile) return <p className="text-center text-text/50">Profile not found</p>;

  const stats = [
    { label: 'Level', value: profile.playerLevel, icon: '⭐' },
    { label: 'XP', value: profile.xp?.toLocaleString(), icon: '⚡' },
    { label: 'Coins', value: profile.coins?.toLocaleString(), icon: '🪙' },
    { label: 'Diamonds', value: profile.diamonds, icon: '💎' },
    { label: 'Current Streak', value: `${profile.currentStreak} 🔥`, icon: '🔥' },
    { label: 'Highest Streak', value: profile.longestStreak, icon: '🏆' },
    { label: 'Games Played', value: profile.gamesPlayed, icon: '🎮' },
    { label: 'Levels Completed', value: profile.levelsCompleted, icon: '✅' },
    { label: 'Achievements', value: profile.achievementsEarned, icon: '🏅' },
  ];

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
      <Link to="/friends" className="text-text/50 hover:text-text text-sm font-semibold">← Friends</Link>

      <GameCard glow>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <img src={profile.avatar} alt="" className="h-24 w-24 rounded-3xl border-4 border-primary/40" />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-3xl font-bold">{profile.username}</h1>
            <p className="text-text/50">
              {profile.isOnline ? (
                <span className="text-success">● Online</span>
              ) : (
                <span>● Offline</span>
              )}
            </p>
          </div>
          <Button variant="reward" onClick={handleChallenge}>Challenge Friend</Button>
        </div>
        {message ? <p className="text-sm text-primary font-semibold mt-4 text-center">{message}</p> : null}
      </GameCard>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {stats.map((s) => (
          <StatBadge key={s.label} label={s.label} value={s.value} icon={s.icon} />
        ))}
      </div>
    </div>
  );
}

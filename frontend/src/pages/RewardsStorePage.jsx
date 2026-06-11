import { motion } from 'framer-motion';
import { Palette, Frame, Sparkles, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { AVATARS } from '../constants/avatars';

const SECTIONS = [
  { id: 'avatars', label: 'Avatars', icon: User },
  { id: 'themes', label: 'Themes', icon: Palette },
  { id: 'borders', label: 'Borders', icon: Frame },
  { id: 'effects', label: 'Effects', icon: Sparkles },
];

const THEMES = [
  { id: 'midnight', name: 'Digital Midnight', colors: ['#060816', '#4D7DFF', '#8B5CFF'], owned: true },
  { id: 'aurora', name: 'Aurora', colors: ['#0D1025', '#3FD9FF', '#8B5CFF'], price: 500 },
  { id: 'ember', name: 'Ember', colors: ['#1a0a0a', '#FF5A7A', '#FFB547'], price: 750 },
];

export default function RewardsStorePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold mb-2">Rewards Store</h1>
        <p className="text-muted">Customize your identity in the sketch universe</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            className="flex items-center gap-2 px-4 py-2 rounded-xl panel-interactive text-sm font-medium text-muted hover:text-text"
          >
            <Icon size={16} /> {label}
          </a>
        ))}
      </div>

      <section id="avatars">
        <h2 className="font-display text-lg font-bold mb-4">Avatars</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(AVATARS).map(([id, av]) => (
            <motion.div key={id} whileHover={{ scale: 1.02 }} className="panel-interactive p-4 text-center">
              <img src={av.image} alt={av.name} className="w-16 h-16 mx-auto rounded-2xl object-cover mb-2" />
              <p className="text-sm font-medium">{av.name}</p>
              {user?.avatarId === id ? (
                <span className="text-xs text-success">Equipped</span>
              ) : (
                <span className="text-xs text-muted">Free</span>
              )}
            </motion.div>
          ))}
        </div>
        <Link to="/profile" className="inline-block mt-4">
          <Button variant="outline" size="sm">Change in Profile</Button>
        </Link>
      </section>

      <section id="themes">
        <h2 className="font-display text-lg font-bold mb-4">Themes</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {THEMES.map((theme) => (
            <GameCard key={theme.id} interactive className="overflow-hidden">
              <div className="flex gap-1 h-3 rounded-full overflow-hidden mb-4">
                {theme.colors.map((c) => (
                  <div key={c} className="flex-1 h-full" style={{ backgroundColor: c }} />
                ))}
              </div>
              <p className="font-semibold">{theme.name}</p>
              {theme.owned ? (
                <p className="text-xs text-success mt-1">Owned</p>
              ) : (
                <p className="text-xs text-warning mt-1">{theme.price} coins</p>
              )}
            </GameCard>
          ))}
        </div>
      </section>

      <section id="borders">
        <h2 className="font-display text-lg font-bold mb-4">Profile Borders</h2>
        <div className="grid sm:grid-cols-4 gap-4">
          {['Classic', 'Neon Edge', 'Sketch Line', 'Champion'].map((name, i) => (
            <GameCard key={name} interactive className="text-center py-8">
              <div
                className={`w-16 h-16 mx-auto rounded-2xl mb-3 ${
                  i === 0 ? 'border-2 border-primary/40' : i === 1 ? 'ring-2 ring-accent' : i === 2 ? 'border border-dashed border-muted' : 'bg-gradient-to-br from-warning/20 to-primary/20'
                }`}
              />
              <p className="text-sm font-medium">{name}</p>
            </GameCard>
          ))}
        </div>
      </section>

      <section id="effects">
        <h2 className="font-display text-lg font-bold mb-4">Victory Effects</h2>
        <p className="text-muted text-sm mb-4">Particle bursts and celebration styles — coming soon</p>
        <GameCard className="text-center py-12">
          <Sparkles className="mx-auto text-accent mb-3" size={32} />
          <p className="text-muted">Premium effects unlock as you progress</p>
        </GameCard>
      </section>
    </div>
  );
}

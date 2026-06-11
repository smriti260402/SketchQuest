import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import LevelPathGrid from '../components/worlds/LevelPathGrid';
import ProgressBar from '../components/ProgressBar';
import LoadingSpinner from '../components/LoadingSpinner';
import * as worldService from '../services/worldService';

export default function WorldDetailPage() {
  const { worldId } = useParams();
  const [world, setWorld] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lockMsg, setLockMsg] = useState(null);

  useEffect(() => {
    worldService
      .fetchWorld(worldId)
      .then(setWorld)
      .catch(() => setWorld(null))
      .finally(() => setLoading(false));
  }, [worldId]);

  if (loading) return <LoadingSpinner />;
  if (!world) return <p className="text-center py-20">World not found</p>;

  if (!world.unlocked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <span className="text-6xl mb-4">🔒</span>
        <h1 className="font-display text-3xl font-bold">{world.name}</h1>
        <p className="text-text/50 mt-2 max-w-md">
          Complete {world.unlockThreshold} levels in the previous world to unlock this realm.
        </p>
        <Link to="/worlds" className="mt-8 text-primary font-bold">
          ← Back to World Map
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`relative px-4 py-12 bg-gradient-to-b ${world.gradient} to-background border-b border-white/5`}
      >
        <div className="max-w-4xl mx-auto text-center">
          <Link to="/worlds" className="absolute left-4 top-4 text-sm text-text/60 hover:text-text">
            ← Worlds
          </Link>
          <span className="text-6xl block mb-4">{world.emoji}</span>
          <h1 className="font-display text-4xl font-bold">{world.name}</h1>
          <p className="text-text/60 mt-2">{world.description}</p>
          <div className="flex justify-center gap-3 mt-4">
            {(world.art || []).map((e) => (
              <span key={e} className="text-2xl">
                {e}
              </span>
            ))}
          </div>
          <div className="max-w-md mx-auto mt-8">
            <div className="flex justify-between text-sm mb-2">
              <span>
                {world.completedLevels} / {world.totalLevels} completed
              </span>
              <span className="font-bold text-primary">{world.progressPercent}%</span>
            </div>
            <ProgressBar percent={world.progressPercent} />
          </div>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto px-4">
        {lockMsg ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-reward text-sm mt-4"
          >
            {lockMsg}
          </motion.p>
        ) : null}
        <LevelPathGrid levels={world.levels} onLockedClick={() => setLockMsg('Complete previous levels first! 🔒')} />
      </div>
    </div>
  );
}

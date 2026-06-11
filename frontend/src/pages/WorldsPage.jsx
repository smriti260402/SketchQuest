import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import WorldCard from '../components/worlds/WorldCard';
import LoadingSpinner from '../components/LoadingSpinner';
import * as worldService from '../services/worldService';

export default function WorldsPage() {
  const [worlds, setWorlds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    worldService.fetchWorlds().then(setWorlds).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading worlds..." />;

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <span className="text-5xl block mb-4">🗺️</span>
          <h1 className="font-display text-4xl font-bold text-gradient">World Map</h1>
          <p className="text-text/50 mt-2">Choose your realm and conquer every level</p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2">
          {worlds.map((world, i) => (
            <WorldCard key={world.id} world={world} index={i} />
          ))}
        </div>

        <Link to="/dashboard" className="block text-center text-primary font-semibold hover:underline">
          ← Dashboard
        </Link>
      </div>
    </div>
  );
}

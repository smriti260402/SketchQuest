import { motion } from 'framer-motion';
import { Sparkles, Pen, Brain, Target } from 'lucide-react';
import Logo from './Logo';

const FEATURES = [
  { icon: Target, title: 'Decode Clues', desc: 'AI-crafted challenges that test your intuition' },
  { icon: Pen, title: 'Draw to Win', desc: 'Premium canvas tools for precise sketching' },
  { icon: Brain, title: 'AI Evaluation', desc: 'Intelligent recognition with adaptive difficulty' },
  { icon: Sparkles, title: 'Compete & Rise', desc: 'Leaderboards, streaks, and achievements' },
];

export default function AuthVisual() {
  return (
    <div className="relative hidden lg:flex flex-col justify-between p-12 xl:p-16 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-secondary/8" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10"
      >
        <Logo to={null} showTagline />
      </motion.div>

      <div className="relative z-10 flex-1 flex flex-col justify-center py-16">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="font-display text-4xl xl:text-5xl font-bold leading-tight mb-6 max-w-md"
        >
          Enter the{' '}
          <span className="text-gradient">Digital Sketch Universe</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-muted text-lg max-w-md mb-12 leading-relaxed"
        >
          A premium AI-powered drawing realm where every stroke matters and intelligence guides your journey.
        </motion.p>

        <div className="grid gap-4 max-w-md">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className="flex items-start gap-4 panel px-5 py-4"
            >
              <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                <Icon size={18} strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-semibold text-sm text-text">{title}</p>
                <p className="text-xs text-muted mt-0.5">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="relative z-10 flex gap-8 text-sm text-muted"
      >
        <div>
          <p className="font-display text-2xl font-bold text-text">80+</p>
          <p>Levels</p>
        </div>
        <div>
          <p className="font-display text-2xl font-bold text-text">4</p>
          <p>Worlds</p>
        </div>
        <div>
          <p className="font-display text-2xl font-bold text-text">AI</p>
          <p>Powered</p>
        </div>
      </motion.div>

      {/* Floating sketch elements */}
      <motion.div
        className="absolute top-1/3 right-12 w-32 h-32 border border-primary/20 rounded-2xl rotate-12"
        animate={{ y: [0, -12, 0], rotate: [12, 8, 12] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-20 h-20 border border-accent/15 rounded-full"
        animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
    </div>
  );
}

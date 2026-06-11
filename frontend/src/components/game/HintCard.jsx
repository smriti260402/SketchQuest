import { motion } from 'framer-motion';
import Button from '../Button';

export default function HintCard({
  title,
  description,
  costLabel,
  unlocked,
  locked,
  onUnlock,
  buttonLabel,
  loading,
  accent = 'primary',
}) {
  const accentClasses = {
    primary: 'border-primary/30 bg-primary/10',
    reward: 'border-reward/30 bg-reward/10',
    secondary: 'border-secondary/30 bg-secondary/10',
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={locked ? { scale: 1.02 } : {}}
      className={`rounded-2xl border p-4 transition-shadow ${
        unlocked ? accentClasses[accent] : 'border-white/10 bg-background/40'
      } ${locked ? 'hover:shadow-lg hover:border-reward/20' : ''}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="font-display font-bold text-sm">{title}</p>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            costLabel === 'FREE' ? 'bg-success/20 text-success' : 'bg-reward/20 text-reward'
          }`}
        >
          {costLabel}
        </span>
      </div>

      {unlocked ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm leading-relaxed"
        >
          {description}
        </motion.p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-text/40 flex items-center gap-2">
            <span>🔒</span> Locked
          </p>
          {buttonLabel ? (
            <Button variant="outline" size="sm" className="w-full" loading={loading} onClick={onUnlock}>
              {buttonLabel}
            </Button>
          ) : null}
        </div>
      )}
    </motion.div>
  );
}

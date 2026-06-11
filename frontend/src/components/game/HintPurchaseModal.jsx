import { motion } from 'framer-motion';
import Button from '../Button';

export default function HintPurchaseModal({ modal, onConfirm, onCancel }) {
  if (!modal) return null;

  const isInsufficient = modal.mode === 'insufficient';
  const currencyLabel = modal.currency === 'diamonds' ? 'Diamonds' : 'Coins';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-card border-2 border-primary/30 p-6 text-center card-glow"
      >
        {isInsufficient ? (
          <>
            <span className="text-5xl block mb-3">😔</span>
            <h3 className="font-display text-xl font-bold mb-2">
              Not Enough {currencyLabel}
            </h3>
            <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
              <div className="rounded-xl bg-background/50 p-3">
                <p className="text-text/50">Current</p>
                <p className="font-bold text-lg">{modal.current}</p>
              </div>
              <div className="rounded-xl bg-background/50 p-3">
                <p className="text-text/50">Required</p>
                <p className="font-bold text-lg text-reward">{modal.required}</p>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={onCancel}>
              Got it
            </Button>
          </>
        ) : (
          <>
            <span className="text-5xl block mb-3">💡</span>
            <h3 className="font-display text-xl font-bold mb-2">Unlock Hint?</h3>
            <p className="text-text/60 mb-6">{modal.message}</p>
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={onCancel}>
                Cancel
              </Button>
              <Button variant="reward" className="flex-1" loading={modal.loading} onClick={onConfirm}>
                Confirm
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

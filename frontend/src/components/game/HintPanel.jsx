import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HintCard from './HintCard';
import LetterRevealCard from './LetterRevealCard';
import HintPurchaseModal from './HintPurchaseModal';
import { HINT_META } from '../../constants/hints';
import * as hintService from '../../services/hintService';

export default function HintPanel({
  sessionId,
  hintState,
  wallet,
  onHintStateChange,
  onWalletUpdate,
  disabled = false,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(null);
  const [modal, setModal] = useState(null);

  if (!hintState) return null;

  const unlocked = new Set(hintState.unlockedHints || ['FREE_HINT']);

  const openPurchaseModal = (meta, isLetter = false) => {
    const message = isLetter
      ? `Spend ${meta.costLabel} to reveal a letter?`
      : `Spend ${meta.costLabel} to unlock this hint?`;
    setModal({ mode: 'confirm', meta, isLetter, message, loading: false });
  };

  const handleInsufficient = (err) => {
    const d = err.response?.data;
    setModal({
      mode: 'insufficient',
      current: d?.current ?? 0,
      required: d?.required ?? 0,
      currency: d?.currency ?? 'coins',
    });
  };

  const executePurchase = async () => {
    if (!modal?.meta) return;
    setModal((m) => ({ ...m, loading: true }));
    setLoading(modal.isLetter ? 'letter' : modal.meta.type);
    try {
      const result = modal.isLetter
        ? await hintService.revealLetter(sessionId)
        : await hintService.purchaseHint(sessionId, modal.meta.type);
      onHintStateChange(result.hintState);
      onWalletUpdate(result.wallet);
      setModal(null);
    } catch (err) {
      if (err.response?.status === 402) {
        handleInsufficient(err);
      }
    } finally {
      setLoading(null);
    }
  };

  const panelContent = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-sm text-text/70 uppercase tracking-wider flex items-center gap-2">
          💡 Hints
        </h3>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-reward/20 text-reward px-2 py-0.5 font-bold">
            🪙 {wallet?.coins ?? 0}
          </span>
          <span className="rounded-full bg-secondary/20 text-secondary px-2 py-0.5 font-bold">
            💎 {wallet?.diamonds ?? 0}
          </span>
        </div>
      </div>

      <HintCard
        title={HINT_META.hint1.title}
        description={hintState.hint1}
        costLabel="FREE"
        unlocked
        accent="primary"
      />

      <HintCard
        title={HINT_META.hint2.title}
        description={hintState.hint2}
        costLabel={HINT_META.hint2.costLabel}
        unlocked={unlocked.has('COIN_HINT_1')}
        locked={!unlocked.has('COIN_HINT_1')}
        buttonLabel={HINT_META.hint2.buttonLabel}
        loading={loading === 'COIN_HINT_1'}
        onUnlock={() => openPurchaseModal(HINT_META.hint2)}
        accent="reward"
      />

      <HintCard
        title={HINT_META.hint3.title}
        description={hintState.hint3}
        costLabel={HINT_META.hint3.costLabel}
        unlocked={unlocked.has('COIN_HINT_2')}
        locked={!unlocked.has('COIN_HINT_2')}
        buttonLabel={HINT_META.hint3.buttonLabel}
        loading={loading === 'COIN_HINT_2'}
        onUnlock={() => openPurchaseModal(HINT_META.hint3)}
        accent="reward"
      />

      <LetterRevealCard
        letterMask={hintState.letterMask}
        letterRevealCount={hintState.letterRevealCount}
        maxReveals={hintState.maxLetterReveals}
        loading={loading === 'letter'}
        disabled={disabled}
        onReveal={() =>
          openPurchaseModal(
            { costLabel: '1 Diamond', cost: 1, currency: 'diamonds' },
            true
          )
        }
      />
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block rounded-3xl bg-card/90 border border-white/10 p-6 h-fit">
        {panelContent}
      </div>

      {/* Mobile bottom drawer */}
      <div className="lg:hidden">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => setDrawerOpen(true)}
          className="fixed bottom-4 right-4 z-40 rounded-full bg-gradient-to-r from-primary to-reward px-5 py-3 font-bold shadow-xl text-sm"
        >
          💡 Hints
        </motion.button>

        <AnimatePresence>
          {drawerOpen ? (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                onClick={() => setDrawerOpen(false)}
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 28 }}
                className="fixed bottom-0 left-0 right-0 z-50 max-h-[75vh] overflow-y-auto rounded-t-3xl bg-card border-t border-white/10 p-6 pb-8 shadow-2xl"
              >
                <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-4" />
                {panelContent}
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>
      </div>

      <HintPurchaseModal
        modal={modal}
        onConfirm={executePurchase}
        onCancel={() => setModal(null)}
      />
    </>
  );
}

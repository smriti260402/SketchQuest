import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import DifficultyBadge from '../components/game/DifficultyBadge';
import DrawingCanvas from '../components/game/DrawingCanvas';
import HintPanel from '../components/game/HintPanel';
import FailureModal from '../components/game/FailureModal';
import DailyRewardModal from '../components/daily/DailyRewardModal';
import StreakMilestoneModal from '../components/daily/StreakMilestoneModal';
import { useDrawingCanvas } from '../hooks/useDrawingCanvas';
import { useAuth } from '../hooks/useAuth';
import * as dailyService from '../services/dailyChallengeService';
import * as streakApi from '../services/streakService';

export default function PlayDailyChallengePage() {
  const navigate = useNavigate();
  const { settings, updateWallet } = useAuth();
  const [game, setGame] = useState(null);
  const [hintState, setHintState] = useState(null);
  const [sessionWallet, setSessionWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [claimModal, setClaimModal] = useState(false);
  const [milestoneModal, setMilestoneModal] = useState(null);
  const [failResult, setFailResult] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [brushSize, setBrushSize] = useState(settings?.brushSize || 4);
  const completionRef = useRef(null);
  const timedOutRef = useRef(false);
  const sessionIdRef = useRef(null);

  const canvas = useDrawingCanvas(brushSize);

  const initGame = useCallback(async () => {
    setLoading(true);
    setEvalResult(null);
    setClaimModal(false);
    setFailResult(null);
    setHintState(null);
    timedOutRef.current = false;
    completionRef.current = null;
    try {
      const data = await dailyService.startChallenge();
      sessionIdRef.current = data.sessionId;
      setGame(data);
      setHintState(data.hintState);
      setSessionWallet(data.wallet);
      setTimeLeft(data.timeLimit);
      canvas.clear();
    } catch (err) {
      if (err.response?.status === 400) navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (!game || claimModal || failResult || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [game, claimModal, failResult, timeLeft]);

  const handleSubmit = async () => {
    if (!sessionIdRef.current || submitting || claimModal || failResult) return;
    setSubmitting(true);
    try {
      const result = await dailyService.completeChallenge({
        sessionId: sessionIdRef.current,
        drawing: canvas.toDataURL(),
        timeRemaining: timeLeft,
      });
      setEvalResult(result);
      setTimeout(() => {
        setEvalResult(null);
        setSubmitting(false);
        completionRef.current = result;
        if (result.passed && result.canClaim) {
          setClaimModal(true);
        } else if (result.passed && result.alreadyCompleted) {
          navigate('/dashboard');
        } else if (!result.passed) {
          setFailResult(result);
        }
        if (result.newMilestones?.length) {
          setMilestoneModal(result.newMilestones[0]);
        }
      }, 1800);
    } catch {
      setSubmitting(false);
    }
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const result = await dailyService.claimReward();
      updateWallet(result.wallet);
      setClaimModal(false);
      if (result.streak?.availableMilestones?.length) {
        setMilestoneModal(result.streak.availableMilestones[0]);
      } else {
        navigate('/dashboard');
      }
    } finally {
      setClaiming(false);
    }
  };

  const handleMilestoneClaim = async () => {
    if (!milestoneModal) return;
    setClaiming(true);
    try {
      const result = await streakApi.claimStreakReward(milestoneModal.milestone);
      updateWallet(result.wallet);
      setMilestoneModal(null);
      navigate('/dashboard');
    } finally {
      setClaiming(false);
    }
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (loading) return <LoadingSpinner message="Loading daily challenge..." />;
  if (!game) return null;

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <div className="relative max-w-4xl mx-auto px-4 py-6 space-y-6">
        <motion.div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card/90 border border-reward/30 px-5 py-4 card-glow">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-text/50 hover:text-text text-sm font-semibold">
              ← Dashboard
            </Link>
            <div>
              <p className="text-xs text-reward uppercase tracking-wider font-bold">Daily Challenge</p>
              <p className="font-display text-xl font-bold">Today&apos;s Quest</p>
            </div>
            <DifficultyBadge difficulty={game.difficulty} />
          </div>
          <div className="rounded-2xl px-5 py-2 font-display text-2xl font-bold tabular-nums bg-reward/20 text-reward border border-reward/30">
            ⏱ {formatTime(timeLeft)}
          </div>
        </motion.div>

        <motion.div className="rounded-3xl bg-gradient-to-br from-reward/20 via-card to-primary/20 border-2 border-reward/20 p-8 text-center card-glow">
          <p className="text-xs font-bold uppercase tracking-widest text-reward mb-3">Your Clue</p>
          <p className="font-display text-xl sm:text-2xl font-bold leading-relaxed">&ldquo;{game.clue}&rdquo;</p>
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-4">
            <DrawingCanvas
              canvasRef={canvas.canvasRef}
              startDraw={canvas.startDraw}
              draw={canvas.draw}
              endDraw={canvas.endDraw}
              onUndo={canvas.undo}
              onRedo={canvas.redo}
              onClear={canvas.clear}
              canUndo={canvas.canUndo}
              canRedo={canvas.canRedo}
              brushSize={brushSize}
              onBrushChange={setBrushSize}
            />
            <AnimatePresence>
              {evalResult ? (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-card border border-primary/30 p-6 text-center">
                  <p className="font-display text-4xl font-bold text-gradient">{evalResult.confidence}%</p>
                  <p className="text-text/50 text-sm">confidence</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <Button variant="reward" size="lg" className="w-full" loading={submitting} disabled={!!claimModal || timeLeft === 0} onClick={handleSubmit}>
              Submit Drawing ✨
            </Button>
          </div>
          <HintPanel
            sessionId={sessionIdRef.current}
            hintState={hintState}
            wallet={sessionWallet}
            disabled={submitting || !!claimModal}
            onHintStateChange={setHintState}
            onWalletUpdate={(w) => {
              setSessionWallet(w);
              updateWallet(w);
            }}
          />
        </div>
      </div>

      <DailyRewardModal
        rewards={claimModal ? completionRef.current?.rewards ?? game.rewards : null}
        onClaim={handleClaim}
        loading={claiming}
      />
      <StreakMilestoneModal milestone={milestoneModal} onClaim={handleMilestoneClaim} loading={claiming} />
      <FailureModal result={failResult} levelId="daily" onRetry={initGame} />
    </div>
  );
}

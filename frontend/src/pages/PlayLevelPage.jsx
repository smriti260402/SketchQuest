import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ArrowLeft, Send } from 'lucide-react';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import UniverseBackground from '../components/design/UniverseBackground';
import DifficultyBadge from '../components/game/DifficultyBadge';
import AiChallengeCard from '../components/game/AiChallengeCard';
import DrawingCanvas from '../components/game/DrawingCanvas';
import DrawingToolbar from '../components/game/DrawingToolbar';
import HintPanel from '../components/game/HintPanel';
import SuccessModal from '../components/game/SuccessModal';
import FailureModal from '../components/game/FailureModal';
import WorldCompleteModal from '../components/worlds/WorldCompleteModal';
import RewardModal from '../components/economy/RewardModal';
import LevelUpModal from '../components/economy/LevelUpModal';
import AchievementUnlockModal from '../components/achievements/AchievementUnlockModal';
import AchievementToast from '../components/achievements/AchievementToast';
import * as achievementService from '../services/achievementService';
import { useDrawingCanvas } from '../hooks/useDrawingCanvas';
import { useAuth } from '../hooks/useAuth';
import * as gameService from '../services/gameService';

export default function PlayLevelPage() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { settings, updateWallet, user, progress } = useAuth();
  const [game, setGame] = useState(null);
  const [hintState, setHintState] = useState(null);
  const [sessionWallet, setSessionWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [rewardData, setRewardData] = useState(null);
  const [levelUpData, setLevelUpData] = useState(null);
  const [modalResult, setModalResult] = useState(null);
  const [worldComplete, setWorldComplete] = useState(null);
  const [brushSize, setBrushSize] = useState(settings?.brushSize || 4);
  const [achievementQueue, setAchievementQueue] = useState([]);
  const [currentAchievement, setCurrentAchievement] = useState(null);
  const [toastAchievement, setToastAchievement] = useState(null);
  const [claimingAchievement, setClaimingAchievement] = useState(false);
  const completionRef = useRef(null);
  const timedOutRef = useRef(false);
  const sessionIdRef = useRef(null);

  const canvas = useDrawingCanvas(brushSize);

  const initGame = useCallback(async () => {
    setLoading(true);
    setEvalResult(null);
    setRewardData(null);
    setLevelUpData(null);
    setModalResult(null);
    setWorldComplete(null);
    setHintState(null);
    setSessionWallet(null);
    setAchievementQueue([]);
    setCurrentAchievement(null);
    setToastAchievement(null);
    timedOutRef.current = false;
    completionRef.current = null;
    try {
      const data = await gameService.startSession(levelId);
      sessionIdRef.current = data.sessionId;
      setGame(data);
      setHintState(data.hintState);
      setSessionWallet(data.wallet ?? progress ?? user);
      setTimeLeft(data.timeLimit);
      canvas.clear();
    } catch {
      navigate('/worlds');
    } finally {
      setLoading(false);
    }
  }, [levelId, navigate]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const showFinalModal = useCallback((result) => {
    if (result.worldCompleted) {
      setWorldComplete({
        name: result.worldName,
        emoji: '',
        stats: { avgScore: result.score, bestAccuracy: result.confidence },
        unlockedNext: result.unlockedWorldName,
        rewards: result.worldRewards,
      });
    } else {
      setModalResult(result);
    }
  }, []);

  const handleTimeout = useCallback(async () => {
    if (!sessionIdRef.current) return;
    setSubmitting(true);
    try {
      const result = await gameService.reportTimeout({
        sessionId: sessionIdRef.current,
        timeTaken: game?.timeLimit ?? 0,
      });
      setModalResult({ ...result, correctWord: game?.word, passed: false });
    } finally {
      setSubmitting(false);
    }
  }, [game]);

  useEffect(() => {
    if (!game || modalResult || rewardData || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (!timedOutRef.current) {
            timedOutRef.current = true;
            handleTimeout();
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [game, modalResult, rewardData, timeLeft, handleTimeout]);

  const handleSubmit = async () => {
    if (!sessionIdRef.current || submitting || modalResult || rewardData) return;
    setSubmitting(true);
    try {
      const result = await gameService.submitDrawing({
        sessionId: sessionIdRef.current,
        drawing: canvas.toDataURL(),
        timeRemaining: timeLeft,
      });
      setEvalResult(result);
      setTimeout(() => {
        setEvalResult(null);
        setSubmitting(false);
        if (result.passed) {
          if (result.wallet) updateWallet(result.wallet);
          completionRef.current = result;
          const unlocked = result.newlyUnlockedAchievements ?? [];
          if (unlocked.length > 0) {
            setAchievementQueue(unlocked);
            setCurrentAchievement(unlocked[0]);
            setToastAchievement(unlocked[0]);
            setTimeout(() => setToastAchievement(null), 4500);
          } else {
            setRewardData({
              economy: { ...result.economy, score: result.score },
              levelUp: result.levelUp,
            });
          }
        } else {
          setModalResult(result);
        }
      }, 1800);
    } catch {
      setSubmitting(false);
    }
  };

  const proceedToRewards = () => {
    const result = completionRef.current;
    if (!result) return;
    setRewardData({
      economy: { ...result.economy, score: result.score },
      levelUp: result.levelUp,
    });
  };

  const advanceAchievementQueue = () => {
    setAchievementQueue((q) => {
      const rest = q.slice(1);
      if (rest.length > 0) {
        setCurrentAchievement(rest[0]);
        setToastAchievement(rest[0]);
        setTimeout(() => setToastAchievement(null), 4500);
      } else {
        setCurrentAchievement(null);
        proceedToRewards();
      }
      return rest;
    });
  };

  const handleAchievementClaim = async () => {
    if (!currentAchievement) return;
    setClaimingAchievement(true);
    try {
      const result = await achievementService.claimAchievement(currentAchievement.id);
      updateWallet(result.wallet);
      advanceAchievementQueue();
    } finally {
      setClaimingAchievement(false);
    }
  };

  const handleRewardContinue = () => {
    const result = completionRef.current;
    const levelUp = rewardData?.levelUp;
    setRewardData(null);
    if (levelUp) setLevelUpData(levelUp);
    else showFinalModal(result);
  };

  const handleLevelUpClose = () => {
    setLevelUpData(null);
    showFinalModal(completionRef.current);
  };

  const handleRetry = () => {
    setModalResult(null);
    initGame();
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const timerUrgent = timeLeft <= 10 && timeLeft > 0;

  if (loading) return <LoadingSpinner message="Preparing challenge..." />;
  if (!game) return null;

  return (
    <div className="min-h-screen relative">
      <UniverseBackground intensity="subtle" />

      <div className="relative max-w-7xl mx-auto px-4 py-6">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6 panel px-5 py-4">
          <div className="flex items-center gap-4">
            <Link to="/worlds" className="flex items-center gap-2 text-muted hover:text-text text-sm transition-colors">
              <ArrowLeft size={16} /> Adventure
            </Link>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider">Level</p>
              <p className="font-display text-xl font-bold">{game.level}</p>
            </div>
            <DifficultyBadge difficulty={game.difficulty} />
          </div>
          <motion.div
            animate={timerUrgent ? { scale: [1, 1.03, 1] } : {}}
            transition={{ repeat: timerUrgent ? Infinity : 0, duration: 0.8 }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 font-display text-lg font-bold tabular-nums ${
              timerUrgent ? 'bg-error/10 text-error border border-error/30' : 'bg-primary/10 text-primary border border-primary/20'
            }`}
          >
            <Clock size={18} strokeWidth={1.75} />
            {formatTime(timeLeft)}
          </motion.div>
        </header>

        {/* 3-column drawing studio */}
        <div className="grid lg:grid-cols-[72px_1fr_300px] gap-4 lg:gap-6">
          {/* Left — tools (desktop) */}
          <div className="hidden lg:flex flex-col items-center panel p-3">
            <DrawingToolbar
              vertical
              brushSize={brushSize}
              onBrushChange={setBrushSize}
              onUndo={canvas.undo}
              onRedo={canvas.redo}
              onClear={canvas.clear}
              canUndo={canvas.canUndo}
              canRedo={canvas.canRedo}
            />
          </div>

          {/* Center — canvas */}
          <div className="space-y-4 min-w-0">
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
              showToolbar={false}
            />

            <AnimatePresence>
              {evalResult && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="panel p-5 text-center"
                >
                  <p className="text-xs text-muted uppercase tracking-wider mb-2">AI Evaluation</p>
                  <p className="text-lg">
                    <span className="text-muted">Prediction:</span>{' '}
                    <span className="font-semibold capitalize text-primary">{evalResult.prediction}</span>
                  </p>
                  <motion.p
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="font-display text-4xl font-bold text-gradient mt-2"
                  >
                    {evalResult.confidence}%
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>

            <Button
              variant="primary"
              size="xl"
              className="w-full glow-blue"
              loading={submitting}
              disabled={!!modalResult || !!rewardData || timeLeft === 0}
              onClick={handleSubmit}
            >
              <Send size={20} /> Submit Drawing
            </Button>
          </div>

          {/* Right — challenge info */}
          <div className="space-y-4">
            <AiChallengeCard game={{ ...game, timeLimit: game.timeLimit }} />
            <HintPanel
              sessionId={sessionIdRef.current}
              hintState={hintState}
              wallet={sessionWallet}
              disabled={submitting || !!modalResult || !!rewardData}
              onHintStateChange={setHintState}
              onWalletUpdate={(w) => {
                setSessionWallet(w);
                updateWallet(w);
              }}
            />
          </div>
        </div>
      </div>

      <AchievementToast achievement={toastAchievement} onDismiss={() => setToastAchievement(null)} />
      <AchievementUnlockModal
        achievement={currentAchievement}
        onClaim={handleAchievementClaim}
        onLater={advanceAchievementQueue}
        claiming={claimingAchievement}
      />
      <RewardModal economy={rewardData?.economy} onContinue={handleRewardContinue} />
      <LevelUpModal levelUp={levelUpData} onClose={handleLevelUpClose} />
      <SuccessModal result={modalResult?.passed ? modalResult : null} onClose={() => setModalResult(null)} />
      <WorldCompleteModal world={worldComplete} onClose={() => setWorldComplete(null)} />
      <FailureModal
        result={modalResult && !modalResult.passed ? modalResult : null}
        onRetry={handleRetry}
      />
    </div>
  );
}

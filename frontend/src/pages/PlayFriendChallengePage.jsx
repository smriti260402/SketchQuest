import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import DifficultyBadge from '../components/game/DifficultyBadge';
import DrawingCanvas from '../components/game/DrawingCanvas';
import HintPanel from '../components/game/HintPanel';
import FailureModal from '../components/game/FailureModal';
import ChallengeResultModal from '../components/social/ChallengeResultModal';
import { useDrawingCanvas } from '../hooks/useDrawingCanvas';
import { useAuth } from '../hooks/useAuth';
import * as friendApi from '../services/friendService';

export default function PlayFriendChallengePage() {
  const { challengeId } = useParams();
  const navigate = useNavigate();
  const { settings, updateWallet } = useAuth();
  const [meta, setMeta] = useState(null);
  const [game, setGame] = useState(null);
  const [hintState, setHintState] = useState(null);
  const [sessionWallet, setSessionWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [finalResult, setFinalResult] = useState(null);
  const [failResult, setFailResult] = useState(null);
  const [brushSize, setBrushSize] = useState(settings?.brushSize || 4);
  const sessionIdRef = useRef(null);

  const canvas = useDrawingCanvas(brushSize);

  const initGame = useCallback(async () => {
    setLoading(true);
    setEvalResult(null);
    setFinalResult(null);
    setFailResult(null);
    try {
      const challenge = await friendApi.fetchChallenge(challengeId);
      setMeta(challenge);
      if (!challenge.canPlay) {
        if (challenge.status === 'COMPLETED') {
          setFinalResult({
            challengeComplete: {
              youWon: challenge.youWon,
              tie: !challenge.winnerId,
              myScore: challenge.myResult?.score ?? 0,
              opponentScore: challenge.opponentResult?.score ?? 0,
              opponent: challenge.opponent.username,
              rewards: challenge.youWon ? { xp: 50, coins: 100 } : { xp: 25, coins: 0 },
            },
          });
        }
        setLoading(false);
        return;
      }
      const data = await friendApi.startChallengePlay(challengeId);
      sessionIdRef.current = data.sessionId;
      setGame(data);
      setHintState(data.hintState);
      setSessionWallet(data.wallet);
      setTimeLeft(data.timeLimit);
      canvas.clear();
    } catch {
      navigate('/friends');
    } finally {
      setLoading(false);
    }
  }, [challengeId, navigate]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (!game || finalResult || failResult || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((t) => (t <= 1 ? 0 : t - 1)), 1000);
    return () => clearInterval(timer);
  }, [game, finalResult, failResult, timeLeft]);

  const handleSubmit = async () => {
    if (!sessionIdRef.current || submitting || finalResult) return;
    setSubmitting(true);
    try {
      const result = await friendApi.submitChallenge(challengeId, {
        sessionId: sessionIdRef.current,
        drawing: canvas.toDataURL(),
        timeRemaining: timeLeft,
      });
      setEvalResult({ confidence: result.accuracy });
      if (result.wallet) updateWallet(result.wallet);
      setTimeout(() => {
        setEvalResult(null);
        setSubmitting(false);
        if (result.challengeComplete || result.waitingForOpponent) {
          setFinalResult(result);
        } else if (!result.passed) {
          setFailResult(result);
        }
      }, 1800);
    } catch {
      setSubmitting(false);
    }
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (loading) return <LoadingSpinner message="Loading challenge..." />;

  if (finalResult && !game) {
    return (
      <ChallengeResultModal
        result={finalResult}
        onClose={() => navigate('/friends')}
      />
    );
  }

  if (!game) return null;

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <div className="relative max-w-4xl mx-auto px-4 py-6 space-y-6">
        <motion.div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card/90 border border-secondary/30 px-5 py-4 card-glow">
          <div className="flex items-center gap-3">
            <Link to="/friends" className="text-text/50 hover:text-text text-sm font-semibold">← Friends</Link>
            <div>
              <p className="text-xs text-secondary uppercase tracking-wider font-bold">Friend Challenge</p>
              <p className="font-display text-xl font-bold">{meta?.challengeCode}</p>
            </div>
            <DifficultyBadge difficulty={game.difficulty} />
          </div>
          <div className="rounded-2xl px-5 py-2 font-display text-2xl font-bold tabular-nums bg-secondary/20 text-secondary border border-secondary/30">
            ⏱ {formatTime(timeLeft)}
          </div>
        </motion.div>

        {meta?.opponent ? (
          <p className="text-center text-sm text-text/50">vs <span className="font-bold text-text">{meta.opponent.username}</span></p>
        ) : null}

        <motion.div className="rounded-3xl bg-gradient-to-br from-secondary/20 via-card to-primary/20 border-2 border-secondary/20 p-8 text-center card-glow">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">Your Clue</p>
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
            <Button variant="reward" size="lg" className="w-full" loading={submitting} disabled={!!finalResult || timeLeft === 0} onClick={handleSubmit}>
              Submit Drawing ✨
            </Button>
          </div>
          <HintPanel
            sessionId={sessionIdRef.current}
            hintState={hintState}
            wallet={sessionWallet}
            disabled={submitting || !!finalResult}
            onHintStateChange={setHintState}
            onWalletUpdate={(w) => {
              setSessionWallet(w);
              updateWallet(w);
            }}
          />
        </div>
      </div>

      <ChallengeResultModal result={finalResult} onClose={() => navigate('/friends')} />
      <FailureModal result={failResult} levelId="challenge" onRetry={initGame} />
    </div>
  );
}

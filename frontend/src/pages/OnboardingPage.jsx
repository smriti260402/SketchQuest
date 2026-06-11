import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import GameCard from '../components/GameCard';
import ProgressSteps from '../components/onboarding/ProgressSteps';
import AvatarCard from '../components/onboarding/AvatarCard';
import { AVATARS } from '../constants/avatars';
import { useAuth } from '../hooks/useAuth';
import * as userService from '../services/userService';

const TUTORIAL_STEPS = [
  { icon: '🧩', title: 'Receive Clue', desc: 'Decode mysterious riddles' },
  { icon: '✏️', title: 'Draw Object', desc: 'Sketch your answer on canvas' },
  { icon: '🤖', title: 'AI Evaluates', desc: 'Convince the AI judge' },
  { icon: '🪙', title: 'Earn Rewards', desc: 'Collect coins and diamonds' },
  { icon: '⭐', title: 'Level Up', desc: 'Gain XP and climb ranks' },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [avatarId, setAvatarId] = useState('explorer');
  const [submitting, setSubmitting] = useState(false);
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const finishOnboarding = async () => {
    setSubmitting(true);
    try {
      const { user } = await userService.completeOnboarding({ avatarId });
      updateUser(user);
      navigate('/dashboard', { replace: true });
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-background">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/15 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-2xl animate-slide-up">
        <ProgressSteps current={step} />

        {step === 1 && (
          <GameCard glow className="text-center py-12">
            <span className="text-6xl mb-6 block animate-float">✨</span>
            <h1 className="font-display text-4xl font-bold text-gradient mb-4">
              Welcome to SketchQuest AI
            </h1>
            <p className="text-text/60 text-lg max-w-md mx-auto leading-relaxed">
              Enter a world where clues spark imagination, sketches battle AI judges, and every
              stroke earns glory. Your adventure begins now.
            </p>
            <Button variant="reward" size="lg" className="mt-10" onClick={() => setStep(2)}>
              Begin Quest →
            </Button>
          </GameCard>
        )}

        {step === 2 && (
          <GameCard glow>
            <h2 className="font-display text-2xl font-bold text-center mb-2">Choose Your Hero</h2>
            <p className="text-text/50 text-center mb-8">Pick an avatar to represent you in the arena</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {AVATARS.map((avatar) => (
                <AvatarCard
                  key={avatar.id}
                  avatar={avatar}
                  selected={avatarId === avatar.id}
                  onSelect={setAvatarId}
                />
              ))}
            </div>
            <div className="flex gap-3 mt-8">
              <Button variant="ghost" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button variant="primary" className="flex-1" onClick={() => setStep(3)}>
                Continue →
              </Button>
            </div>
          </GameCard>
        )}

        {step === 3 && (
          <GameCard glow>
            <h2 className="font-display text-2xl font-bold text-center mb-8">How You&apos;ll Play</h2>
            <div className="space-y-4">
              {TUTORIAL_STEPS.map((item, i) => (
                <div
                  key={item.title}
                  className="flex items-center gap-4 rounded-2xl bg-background/50 p-4 border border-white/5 animate-slide-up"
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-secondary/30 text-2xl">
                    {item.icon}
                  </span>
                  <div>
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="text-sm text-text/50">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-8">
              <Button variant="ghost" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button variant="primary" className="flex-1" onClick={() => setStep(4)}>
                Almost there →
              </Button>
            </div>
          </GameCard>
        )}

        {step === 4 && (
          <GameCard glow className="text-center py-10">
            <img
              src={AVATARS.find((a) => a.id === avatarId)?.image}
              alt=""
              className="h-28 w-28 mx-auto rounded-3xl border-4 border-reward/50 shadow-xl mb-6"
            />
            <h2 className="font-display text-3xl font-bold text-gradient mb-3">You&apos;re Ready!</h2>
            <p className="text-text/60 mb-8">
              Your hero is equipped. The AI judge awaits your first masterpiece.
            </p>
            <Button variant="reward" size="lg" loading={submitting} onClick={finishOnboarding}>
              Enter Dashboard 🎮
            </Button>
          </GameCard>
        )}
      </div>
    </div>
  );
}

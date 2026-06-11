import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, Pen, Brain, Trophy, Users, Calendar, BarChart3 } from 'lucide-react';
import Button from '../components/Button';
import GameCard from '../components/GameCard';

const STEPS = [
  { icon: Target, title: 'Decode the Clue', desc: 'AI-crafted riddles that challenge your intuition' },
  { icon: Pen, title: 'Draw Your Answer', desc: 'Premium canvas tools in a digital sketch universe' },
  { icon: Brain, title: 'Convince the AI', desc: 'Intelligent recognition evaluates every stroke' },
];

const FEATURES = [
  { icon: Brain, title: 'AI Challenges' },
  { icon: Calendar, title: 'Daily Missions' },
  { icon: Trophy, title: 'Achievements' },
  { icon: BarChart3, title: 'Leaderboards' },
  { icon: Users, title: 'Friend Battles' },
];

export default function LandingPage() {
  return (
    <div>
      <section className="px-6 py-20 md:py-32 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent mb-6">
            Digital Sketch Universe
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-[1.1] mb-6">
            <span className="text-gradient">Decode. Draw. Conquer.</span>
          </h1>
          <p className="text-lg text-muted leading-relaxed mb-10 max-w-xl mx-auto">
            A premium AI-powered drawing platform where intelligence meets creativity.
            Enter the sketch realm and rise through the ranks.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button variant="primary" size="lg">Begin Your Journey</Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">Sign In</Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="px-6 py-16 max-w-6xl mx-auto">
        <h2 className="font-display text-2xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <GameCard elevated className="h-full text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon size={24} strokeWidth={1.5} />
                </div>
                <h3 className="font-display font-bold mb-2">{title}</h3>
                <p className="text-sm text-muted">{desc}</p>
              </GameCard>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="px-6 py-16 max-w-6xl mx-auto border-t border-border">
        <div className="flex flex-wrap justify-center gap-4">
          {FEATURES.map(({ icon: Icon, title }) => (
            <div key={title} className="flex items-center gap-2 panel px-5 py-3 text-sm font-medium text-muted">
              <Icon size={16} className="text-primary" />
              {title}
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 py-20 text-center">
        <GameCard elevated className="max-w-2xl mx-auto py-12">
          <h2 className="font-display text-2xl font-bold mb-3">Ready to enter the universe?</h2>
          <p className="text-muted mb-8">Join players decoding clues and mastering the art of AI sketching.</p>
          <Link to="/register">
            <Button variant="primary" size="lg">Create Free Account</Button>
          </Link>
        </GameCard>
      </section>
    </div>
  );
}

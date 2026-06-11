const CHALLENGE_POOL = [
  {
    word: 'apple',
    clue: 'I am red or green and keep the doctor away.',
    hint1: 'Fruit',
    hint2: 'Grows on trees',
    hint3: 'Has a core with seeds',
    difficulty: 'easy',
  },
  {
    word: 'bicycle',
    clue: 'I have two circles but I am not a snowman.',
    hint1: 'Transportation',
    hint2: 'Has two wheels',
    hint3: 'People ride it to travel short distances',
    difficulty: 'medium',
  },
  {
    word: 'tree',
    clue: 'I stand tall with leaves but never walk.',
    hint1: 'Plants',
    hint2: 'Has branches',
    hint3: 'Grows in forests',
    difficulty: 'easy',
  },
  {
    word: 'camera',
    clue: 'I capture moments in a single click.',
    hint1: 'Device',
    hint2: 'Has a lens',
    hint3: 'Takes photos',
    difficulty: 'medium',
  },
  {
    word: 'helicopter',
    clue: 'I chop the air with spinning blades above.',
    hint1: 'Aircraft',
    hint2: 'Rotor on top',
    hint3: 'Can hover in place',
    difficulty: 'hard',
  },
  {
    word: 'satellite',
    clue: 'I orbit silently and beam signals home.',
    hint1: 'Space tech',
    hint2: 'Circles Earth',
    hint3: 'Used for communication',
    difficulty: 'hard',
  },
  {
    word: 'robot',
    clue: 'I beep and obey with metal joints.',
    hint1: 'Machine',
    hint2: 'Automated',
    hint3: 'Has arms',
    difficulty: 'medium',
  },
  {
    word: 'rainbow',
    clue: 'I arch across the sky after storms.',
    hint1: 'Weather',
    hint2: 'Many colors',
    hint3: 'Appears after rain',
    difficulty: 'easy',
  },
];

const DAILY_REWARDS = {
  coins: 200,
  diamonds: 5,
  xp: 100,
};

const STREAK_MILESTONES = {
  7: { coins: 500, diamonds: 0, badge: 'Week Warrior' },
  30: { coins: 1000, diamonds: 25, badge: 'Consistency Master' },
  100: { coins: 5000, diamonds: 100, badge: 'Legendary Sketcher' },
};

const MILESTONE_THRESHOLDS = [7, 30, 100];

module.exports = {
  CHALLENGE_POOL,
  DAILY_REWARDS,
  STREAK_MILESTONES,
  MILESTONE_THRESHOLDS,
};

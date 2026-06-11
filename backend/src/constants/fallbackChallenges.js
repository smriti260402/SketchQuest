const { randomUUID } = require('crypto');

const POOLS = {
  beginner: [
    'apple', 'fish', 'star', 'tree', 'cup', 'ball', 'car', 'cat', 'dog', 'sun',
    'moon', 'book', 'hat', 'shoe', 'key', 'door', 'egg', 'cake', 'bird', 'boat',
  ],
  intermediate: [
    'bicycle', 'camera', 'guitar', 'bridge', 'clock', 'ladder', 'piano', 'rocket',
    'helmet', 'wallet', 'basket', 'candle', 'mirror', 'pillow', 'window', 'garden',
  ],
  advanced: [
    'microscope', 'satellite', 'submarine', 'astronaut', 'windmill', 'telescope',
    'parachute', 'skyscraper', 'lighthouse', 'octopus', 'penguin', 'tornado',
  ],
  expert: [
    'compass', 'robot', 'gravity', 'algorithm', 'molecule', 'galaxy', 'prism',
    'nebula', 'velocity', 'infinity',
  ],
};

function pickFallback(difficulty, excludeWords = []) {
  const exclude = new Set(excludeWords.map((w) => w.toLowerCase()));
  const pool = POOLS[difficulty] || POOLS.intermediate;
  const available = pool.filter((w) => !exclude.has(w.toLowerCase()));
  const word = (available.length ? available : pool)[
    Math.floor(Math.random() * (available.length || pool.length))
  ];
  return {
    challengeId: randomUUID(),
    word,
    clue: `I am a ${difficulty} mystery — think carefully about everyday shapes.`,
    hint1: 'People encounter me in daily life.',
    hint2: 'My silhouette is recognizable when sketched.',
    hint3: `The answer relates to ${word.charAt(0).toUpperCase()}...`,
    difficulty,
    source: 'fallback',
  };
}

module.exports = { pickFallback, POOLS };

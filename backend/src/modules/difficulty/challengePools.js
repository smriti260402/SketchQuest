const CHALLENGE_POOLS = {
  beginner: ['apple', 'fish', 'tree', 'star', 'cup', 'ball', 'cat', 'dog', 'sun', 'moon'],
  intermediate: ['camera', 'bridge', 'bicycle', 'clock', 'guitar', 'house', 'flower', 'book', 'phone', 'chair'],
  advanced: ['satellite', 'microscope', 'submarine', 'astronaut', 'windmill', 'helicopter', 'telescope', 'lighthouse'],
  expert: ['compass', 'robot', 'galaxy', 'molecule', 'nebula', 'algorithm', 'velocity', 'infinity'],
};

const TIER_ORDER = ['beginner', 'intermediate', 'advanced', 'expert'];

function getPool(difficulty) {
  return CHALLENGE_POOLS[difficulty] || CHALLENGE_POOLS.intermediate;
}

module.exports = { CHALLENGE_POOLS, TIER_ORDER, getPool };

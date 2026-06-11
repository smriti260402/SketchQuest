export const HINT_META = {
  hint1: {
    title: 'Hint 1',
    type: 'FREE_HINT',
    cost: 0,
    costLabel: 'FREE',
    currency: null,
    buttonLabel: null,
    penalty: 0,
  },
  hint2: {
    title: 'Hint 2',
    type: 'COIN_HINT_1',
    cost: 50,
    costLabel: '50 Coins',
    currency: 'coins',
    buttonLabel: 'Unlock Hint',
    penalty: 50,
  },
  hint3: {
    title: 'Hint 3 — Premium',
    type: 'COIN_HINT_2',
    cost: 100,
    costLabel: '100 Coins',
    currency: 'coins',
    buttonLabel: 'Unlock Premium Hint',
    penalty: 100,
  },
};

export const LETTER_REVEAL = {
  cost: 1,
  costLabel: '1 Diamond',
  maxReveals: 3,
  penalty: 75,
};

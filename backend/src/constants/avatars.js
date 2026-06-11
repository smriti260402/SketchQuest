const AVATARS = {
  explorer: {
    id: 'explorer',
    name: 'Explorer',
    description: 'Brave pathfinder of hidden clues',
    image: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Explorer',
  },
  fox: {
    id: 'fox',
    name: 'Fox',
    description: 'Clever and quick on the draw',
    image: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Fox',
  },
  robot: {
    id: 'robot',
    name: 'Robot',
    description: 'Precision circuits, perfect strokes',
    image: 'https://api.dicebear.com/7.x.bottts/svg?seed=Robot',
  },
  owl: {
    id: 'owl',
    name: 'Owl',
    description: 'Wise judge of every sketch',
    image: 'https://api.dicebear.com/7.x.adventurer/svg?seed=Owl',
  },
  astronaut: {
    id: 'astronaut',
    name: 'Astronaut',
    description: 'Sketching among the stars',
    image: 'https://api.dicebear.com/7.x.adventurer/svg?seed=Astronaut',
  },
  wizard: {
    id: 'wizard',
    name: 'Wizard',
    description: 'Master of magical lines',
    image: 'https://api.dicebear.com/7.x.adventurer/svg?seed=Wizard',
  },
};

function getAvatarById(avatarId) {
  return AVATARS[avatarId] || AVATARS.explorer;
}

function resolveAvatarUrl(avatarId) {
  return getAvatarById(avatarId).image;
}

module.exports = { AVATARS, getAvatarById, resolveAvatarUrl };

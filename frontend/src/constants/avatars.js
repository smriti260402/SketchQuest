export const AVATARS = [
  {
    id: 'explorer',
    name: 'Explorer',
    description: 'Brave pathfinder of hidden clues',
    image: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Explorer',
  },
  {
    id: 'fox',
    name: 'Fox',
    description: 'Clever and quick on the draw',
    image: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Fox',
  },
  {
    id: 'robot',
    name: 'Robot',
    description: 'Precision circuits, perfect strokes',
    image: 'https://api.dicebear.com/7.x/bottts/svg?seed=Robot',
  },
  {
    id: 'owl',
    name: 'Owl',
    description: 'Wise judge of every sketch',
    image: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Owl',
  },
  {
    id: 'astronaut',
    name: 'Astronaut',
    description: 'Sketching among the stars',
    image: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Astronaut',
  },
  {
    id: 'wizard',
    name: 'Wizard',
    description: 'Master of magical lines',
    image: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Wizard',
  },
];

export function getAvatarById(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}

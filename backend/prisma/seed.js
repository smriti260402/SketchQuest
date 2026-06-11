const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { getDifficultyForLevel } = require('../src/constants/progression');
const { resolveAvatarUrl } = require('../src/constants/avatars');
const { WORLDS, LEVEL_CONTENT } = require('./seedData');

const prisma = new PrismaClient();

const CHALLENGE_TEMPLATES = [
  { word: 'apple', difficulty: 'beginner', category: 'food', clue: 'A crunchy red or green fruit.', hint1: 'Teachers love them.', hint2: 'Keeps doctors away.', hint3: 'Round fruit with a stem.' },
  { word: 'bicycle', difficulty: 'intermediate', category: 'transport', clue: 'Two wheels powered by pedals.', hint1: 'Eco-friendly transport.', hint2: 'Has handlebars.', hint3: 'You might ride one to school.' },
  { word: 'satellite', difficulty: 'advanced', category: 'space', clue: 'Orbits Earth collecting data.', hint1: 'Used for communication.', hint2: 'Launched by rockets.', hint3: 'Circles the planet.' },
];

async function main() {
  await prisma.hintUsage.deleteMany();
  await prisma.levelCompletion.deleteMany();
  await prisma.gameSession.deleteMany();
  await prisma.userProgress.deleteMany();
  await prisma.level.deleteMany();
  await prisma.world.deleteMany();

  for (const world of WORLDS) {
    const created = await prisma.world.create({ data: world });
    const content = LEVEL_CONTENT[world.order];
    const baseLevel = (world.order - 1) * 20;

    for (let i = 0; i < 20; i++) {
      const [word, clue, hints] = content[i];
      const levelNumber = baseLevel + i + 1;
      await prisma.level.create({
        data: {
          worldId: created.id,
          levelNumber,
          name: `${world.name} — Stage ${i + 1}`,
          difficulty: getDifficultyForLevel(levelNumber),
          word,
          clue,
          hint1: hints[0],
          hint2: hints[1],
          hint3: hints[2],
          isLocked: !(world.order === 1 && i === 0),
        },
      });
    }
  }

  const adminExists = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (!adminExists) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@sketchquest.ai',
        passwordHash,
        role: 'ADMIN',
        avatarId: 'explorer',
        avatar: resolveAvatarUrl('explorer'),
        onboardingCompleted: true,
        coins: 10000,
        diamonds: 100,
      },
    });
    console.log('Seeded admin user: admin@sketchquest.ai / admin123');
  }

  for (const tpl of CHALLENGE_TEMPLATES) {
    const exists = await prisma.challengeTemplate.findFirst({ where: { word: tpl.word } });
    if (!exists) {
      await prisma.challengeTemplate.create({ data: tpl });
    }
  }

  console.log('Seeded 4 worlds and 80 levels');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

-- Phase 5: Rewards Economy

CREATE TYPE "RewardType" AS ENUM ('XP', 'COINS', 'DIAMONDS');
CREATE TYPE "RewardSource" AS ENUM ('LEVEL_COMPLETION', 'WORLD_COMPLETION', 'MILESTONE', 'BONUS');

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "playerLevel" INTEGER NOT NULL DEFAULT 1;

UPDATE "User" SET "playerLevel" = "level" WHERE "playerLevel" = 1 AND "level" > 1;

CREATE TABLE "RewardTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rewardType" "RewardType" NOT NULL,
    "amount" INTEGER NOT NULL,
    "source" "RewardSource" NOT NULL,
    "referenceId" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RewardTransaction_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RewardTransaction_userId_idx" ON "RewardTransaction"("userId");
CREATE INDEX "RewardTransaction_createdAt_idx" ON "RewardTransaction"("createdAt");

ALTER TABLE "RewardTransaction" ADD CONSTRAINT "RewardTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

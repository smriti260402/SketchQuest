-- Phase 7: Daily Challenges & Streak System

ALTER TYPE "RewardSource" ADD VALUE IF NOT EXISTS 'DAILY_CHALLENGE';
ALTER TYPE "RewardSource" ADD VALUE IF NOT EXISTS 'STREAK_MILESTONE';

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "lastDailyCompletionDate" DATE;

DROP TABLE IF EXISTS "DailyChallenge" CASCADE;

CREATE TABLE "DailyChallenge" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "word" TEXT NOT NULL,
    "clue" TEXT NOT NULL,
    "hint1" TEXT NOT NULL,
    "hint2" TEXT NOT NULL,
    "hint3" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL DEFAULT 'medium',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DailyChallenge_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DailyChallenge_date_key" ON "DailyChallenge"("date");

CREATE TABLE "UserDailyChallenge" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dailyChallengeId" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "rewardClaimed" BOOLEAN NOT NULL DEFAULT false,
    "score" INTEGER NOT NULL DEFAULT 0,
    "sessionId" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserDailyChallenge_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "UserDailyChallenge_userId_dailyChallengeId_key" ON "UserDailyChallenge"("userId", "dailyChallengeId");
CREATE INDEX "UserDailyChallenge_userId_idx" ON "UserDailyChallenge"("userId");

ALTER TABLE "UserDailyChallenge" ADD CONSTRAINT "UserDailyChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserDailyChallenge" ADD CONSTRAINT "UserDailyChallenge_dailyChallengeId_fkey" FOREIGN KEY ("dailyChallengeId") REFERENCES "DailyChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "StreakRewardClaim" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "milestone" INTEGER NOT NULL,
    "claimedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StreakRewardClaim_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "StreakRewardClaim_userId_milestone_key" ON "StreakRewardClaim"("userId", "milestone");
CREATE INDEX "StreakRewardClaim_userId_idx" ON "StreakRewardClaim"("userId");

ALTER TABLE "StreakRewardClaim" ADD CONSTRAINT "StreakRewardClaim_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GameSession" ALTER COLUMN "levelId" DROP NOT NULL;
ALTER TABLE "GameSession" ADD COLUMN IF NOT EXISTS "dailyChallengeId" TEXT;
CREATE INDEX IF NOT EXISTS "GameSession_dailyChallengeId_idx" ON "GameSession"("dailyChallengeId");
ALTER TABLE "GameSession" ADD CONSTRAINT "GameSession_dailyChallengeId_fkey" FOREIGN KEY ("dailyChallengeId") REFERENCES "DailyChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "HintUsage" ALTER COLUMN "levelId" DROP NOT NULL;

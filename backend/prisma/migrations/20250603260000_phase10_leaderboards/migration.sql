-- Phase 10: Leaderboards & Competition

CREATE TYPE "LeaderboardCategory" AS ENUM ('XP', 'LEVEL', 'COINS', 'ACCURACY');
CREATE TYPE "HallOfFameType" AS ENUM ('HIGHEST_XP', 'HIGHEST_ACCURACY', 'LONGEST_STREAK', 'MOST_CHALLENGES_WON');

CREATE TABLE "LeaderboardSnapshot" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "level" INTEGER NOT NULL DEFAULT 1,
    "coins" INTEGER NOT NULL DEFAULT 0,
    "accuracy" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rankXP" INTEGER,
    "rankLevel" INTEGER,
    "rankCoins" INTEGER,
    "rankAccuracy" INTEGER,
    "snapshotDate" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeaderboardSnapshot_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LeaderboardSnapshot_userId_snapshotDate_key" ON "LeaderboardSnapshot"("userId", "snapshotDate");
CREATE INDEX "LeaderboardSnapshot_snapshotDate_idx" ON "LeaderboardSnapshot"("snapshotDate");
CREATE INDEX "LeaderboardSnapshot_userId_idx" ON "LeaderboardSnapshot"("userId");

ALTER TABLE "LeaderboardSnapshot" ADD CONSTRAINT "LeaderboardSnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "RankHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "category" "LeaderboardCategory" NOT NULL,
    "oldRank" INTEGER NOT NULL,
    "newRank" INTEGER NOT NULL,
    "changeAmount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RankHistory_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RankHistory_userId_idx" ON "RankHistory"("userId");
CREATE INDEX "RankHistory_createdAt_idx" ON "RankHistory"("createdAt");

ALTER TABLE "RankHistory" ADD CONSTRAINT "RankHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "HallOfFameRecord" (
    "id" TEXT NOT NULL,
    "type" "HallOfFameType" NOT NULL,
    "userId" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "achievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "HallOfFameRecord_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "HallOfFameRecord_type_key" ON "HallOfFameRecord"("type");

ALTER TABLE "HallOfFameRecord" ADD CONSTRAINT "HallOfFameRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "LeaderboardAnalytics" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "eventType" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeaderboardAnalytics_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LeaderboardAnalytics_eventType_idx" ON "LeaderboardAnalytics"("eventType");
CREATE INDEX "LeaderboardAnalytics_createdAt_idx" ON "LeaderboardAnalytics"("createdAt");

ALTER TABLE "LeaderboardAnalytics" ADD CONSTRAINT "LeaderboardAnalytics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

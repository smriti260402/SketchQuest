-- Phase 13: Adaptive Difficulty & Player Performance

CREATE TABLE "PlayerPerformance" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "totalGames" INTEGER NOT NULL DEFAULT 0,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "losses" INTEGER NOT NULL DEFAULT 0,
    "averageAccuracy" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "averageCompletionTime" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "averageHintsUsed" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "highestConfidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "currentDifficulty" TEXT NOT NULL DEFAULT 'intermediate',
    "mostUsedHintType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PlayerPerformance_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlayerPerformance_userId_key" ON "PlayerPerformance"("userId");

CREATE TABLE "PlayerSkillProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "skillScore" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "recommendedDifficulty" TEXT NOT NULL DEFAULT 'intermediate',
    "lastUpdated" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PlayerSkillProfile_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlayerSkillProfile_userId_key" ON "PlayerSkillProfile"("userId");

ALTER TABLE "PlayerPerformance" ADD CONSTRAINT "PlayerPerformance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PlayerSkillProfile" ADD CONSTRAINT "PlayerSkillProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

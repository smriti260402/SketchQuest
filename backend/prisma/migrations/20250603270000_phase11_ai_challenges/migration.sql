-- Phase 11: AI Challenge Generation

CREATE TABLE "AiChallenge" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "levelId" TEXT,
    "word" TEXT NOT NULL,
    "clue" TEXT NOT NULL,
    "hint1" TEXT NOT NULL,
    "hint2" TEXT NOT NULL,
    "hint3" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL DEFAULT 'intermediate',
    "source" TEXT NOT NULL DEFAULT 'ai',
    "promptTokens" INTEGER NOT NULL DEFAULT 0,
    "completionTokens" INTEGER NOT NULL DEFAULT 0,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AiChallenge_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AiChallenge_userId_idx" ON "AiChallenge"("userId");
CREATE INDEX "AiChallenge_levelId_idx" ON "AiChallenge"("levelId");
CREATE INDEX "AiChallenge_userId_levelId_idx" ON "AiChallenge"("userId", "levelId");
CREATE INDEX "AiChallenge_generatedAt_idx" ON "AiChallenge"("generatedAt");

ALTER TABLE "AiChallenge" ADD CONSTRAINT "AiChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AiChallenge" ADD CONSTRAINT "AiChallenge_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "AiGenerationLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "endpoint" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "difficulty" TEXT,
    "promptTokens" INTEGER NOT NULL DEFAULT 0,
    "completionTokens" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AiGenerationLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AiGenerationLog_createdAt_idx" ON "AiGenerationLog"("createdAt");
CREATE INDEX "AiGenerationLog_source_idx" ON "AiGenerationLog"("source");

ALTER TABLE "AiGenerationLog" ADD CONSTRAINT "AiGenerationLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "GameSession" ADD COLUMN IF NOT EXISTS "aiChallengeId" TEXT;
CREATE INDEX IF NOT EXISTS "GameSession_aiChallengeId_idx" ON "GameSession"("aiChallengeId");
ALTER TABLE "GameSession" ADD CONSTRAINT "GameSession_aiChallengeId_fkey" FOREIGN KEY ("aiChallengeId") REFERENCES "AiChallenge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

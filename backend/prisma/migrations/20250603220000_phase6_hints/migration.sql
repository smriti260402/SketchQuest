-- Phase 6: Hint System & Hint Economy

CREATE TYPE "HintType" AS ENUM ('FREE_HINT', 'COIN_HINT_1', 'COIN_HINT_2', 'LETTER_REVEAL');

ALTER TABLE "Level" ADD COLUMN IF NOT EXISTS "hint1" TEXT;
ALTER TABLE "Level" ADD COLUMN IF NOT EXISTS "hint2" TEXT;
ALTER TABLE "Level" ADD COLUMN IF NOT EXISTS "hint3" TEXT;

UPDATE "Level" SET
  "hint1" = COALESCE("hints"->>0, ''),
  "hint2" = COALESCE("hints"->>1, ''),
  "hint3" = COALESCE("hints"->>2, '')
WHERE "hint1" IS NULL;

ALTER TABLE "Level" ALTER COLUMN "hint1" SET NOT NULL;
ALTER TABLE "Level" ALTER COLUMN "hint2" SET NOT NULL;
ALTER TABLE "Level" ALTER COLUMN "hint3" SET NOT NULL;

ALTER TABLE "Level" DROP COLUMN IF EXISTS "hints";

ALTER TABLE "GameSession" ADD COLUMN IF NOT EXISTS "coinsSpent" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "GameSession" ADD COLUMN IF NOT EXISTS "diamondsSpent" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "GameSession" ADD COLUMN IF NOT EXISTS "hintCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "GameSession" ADD COLUMN IF NOT EXISTS "revealedLetters" JSONB NOT NULL DEFAULT '[]';

CREATE TABLE "HintUsage" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "hintType" "HintType" NOT NULL,
    "cost" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HintUsage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "HintUsage_userId_idx" ON "HintUsage"("userId");
CREATE INDEX "HintUsage_sessionId_idx" ON "HintUsage"("sessionId");
CREATE INDEX "HintUsage_levelId_idx" ON "HintUsage"("levelId");

ALTER TABLE "HintUsage" ADD CONSTRAINT "HintUsage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "HintUsage" ADD CONSTRAINT "HintUsage_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "HintUsage" ADD CONSTRAINT "HintUsage_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level"("id") ON DELETE CASCADE ON UPDATE CASCADE;

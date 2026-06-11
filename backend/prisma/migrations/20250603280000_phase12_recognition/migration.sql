-- Phase 12: Drawing Recognition

CREATE TABLE "DrawingSubmission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "levelId" TEXT,
    "sessionId" TEXT,
    "expectedWord" TEXT NOT NULL,
    "prediction" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "score" INTEGER NOT NULL,
    "topPredictions" JSONB,
    "source" TEXT NOT NULL DEFAULT 'cnn',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DrawingSubmission_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "DrawingSubmission_userId_idx" ON "DrawingSubmission"("userId");
CREATE INDEX "DrawingSubmission_levelId_idx" ON "DrawingSubmission"("levelId");
CREATE INDEX "DrawingSubmission_expectedWord_idx" ON "DrawingSubmission"("expectedWord");
CREATE INDEX "DrawingSubmission_createdAt_idx" ON "DrawingSubmission"("createdAt");

ALTER TABLE "DrawingSubmission" ADD CONSTRAINT "DrawingSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Phase 9: Friends & Social System

CREATE TYPE "FriendRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');
CREATE TYPE "FriendChallengeStatus" AS ENUM ('PENDING', 'ACTIVE', 'COMPLETED', 'EXPIRED');
CREATE TYPE "ActivityType" AS ENUM ('LEVEL_COMPLETE', 'XP_EARNED', 'ACHIEVEMENT', 'DAILY_COMPLETE', 'FRIEND_ADDED', 'CHALLENGE_WON');

ALTER TYPE "RewardSource" ADD VALUE IF NOT EXISTS 'FRIEND_CHALLENGE';

DROP TABLE IF EXISTS "Friend" CASCADE;

CREATE TABLE "FriendRequest" (
    "id" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "status" "FriendRequestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FriendRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FriendRequest_senderId_receiverId_key" ON "FriendRequest"("senderId", "receiverId");
CREATE INDEX "FriendRequest_receiverId_idx" ON "FriendRequest"("receiverId");

ALTER TABLE "FriendRequest" ADD CONSTRAINT "FriendRequest_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FriendRequest" ADD CONSTRAINT "FriendRequest_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Friendship" (
    "id" TEXT NOT NULL,
    "userOneId" TEXT NOT NULL,
    "userTwoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Friendship_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Friendship_userOneId_userTwoId_key" ON "Friendship"("userOneId", "userTwoId");
CREATE INDEX "Friendship_userOneId_idx" ON "Friendship"("userOneId");
CREATE INDEX "Friendship_userTwoId_idx" ON "Friendship"("userTwoId");

ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_userOneId_fkey" FOREIGN KEY ("userOneId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_userTwoId_fkey" FOREIGN KEY ("userTwoId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "FriendChallenge" (
    "id" TEXT NOT NULL,
    "challengeCode" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "opponentId" TEXT NOT NULL,
    "levelId" TEXT,
    "challengeWord" TEXT NOT NULL,
    "challengeClue" TEXT NOT NULL,
    "hint1" TEXT NOT NULL,
    "hint2" TEXT NOT NULL,
    "hint3" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL DEFAULT 'medium',
    "status" "FriendChallengeStatus" NOT NULL DEFAULT 'PENDING',
    "winnerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    CONSTRAINT "FriendChallenge_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FriendChallenge_challengeCode_key" ON "FriendChallenge"("challengeCode");
CREATE INDEX "FriendChallenge_creatorId_idx" ON "FriendChallenge"("creatorId");
CREATE INDEX "FriendChallenge_opponentId_idx" ON "FriendChallenge"("opponentId");

ALTER TABLE "FriendChallenge" ADD CONSTRAINT "FriendChallenge_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FriendChallenge" ADD CONSTRAINT "FriendChallenge_opponentId_fkey" FOREIGN KEY ("opponentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FriendChallenge" ADD CONSTRAINT "FriendChallenge_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "FriendChallengeResult" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "accuracy" INTEGER NOT NULL DEFAULT 0,
    "timeTaken" INTEGER NOT NULL DEFAULT 0,
    "hintsUsed" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FriendChallengeResult_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FriendChallengeResult_challengeId_userId_key" ON "FriendChallengeResult"("challengeId", "userId");
CREATE INDEX "FriendChallengeResult_userId_idx" ON "FriendChallengeResult"("userId");

ALTER TABLE "FriendChallengeResult" ADD CONSTRAINT "FriendChallengeResult_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "FriendChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FriendChallengeResult" ADD CONSTRAINT "FriendChallengeResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "FriendActivity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "ActivityType" NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FriendActivity_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "FriendActivity_userId_idx" ON "FriendActivity"("userId");
CREATE INDEX "FriendActivity_createdAt_idx" ON "FriendActivity"("createdAt");

ALTER TABLE "FriendActivity" ADD CONSTRAINT "FriendActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GameSession" ADD COLUMN IF NOT EXISTS "friendChallengeId" TEXT;
CREATE INDEX IF NOT EXISTS "GameSession_friendChallengeId_idx" ON "GameSession"("friendChallengeId");
ALTER TABLE "GameSession" ADD CONSTRAINT "GameSession_friendChallengeId_fkey" FOREIGN KEY ("friendChallengeId") REFERENCES "FriendChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

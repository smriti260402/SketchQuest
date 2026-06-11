-- Phase 15: Production hardening indexes

CREATE INDEX IF NOT EXISTS "GameSession_userId_startedAt_idx" ON "GameSession"("userId", "startedAt");
CREATE INDEX IF NOT EXISTS "GameSession_startedAt_idx" ON "GameSession"("startedAt");

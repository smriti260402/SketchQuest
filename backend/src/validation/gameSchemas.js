const { z } = require('zod');

const startSessionSchema = z.object({
  body: z.object({
    levelId: z.string().uuid(),
  }),
});

const submitDrawingSchema = z.object({
  body: z.object({
    sessionId: z.string().uuid(),
    drawing: z.string().min(10),
    timeRemaining: z.number().int().min(0).optional(),
  }),
});

const timeoutSchema = z.object({
  body: z.object({
    sessionId: z.string().uuid(),
    timeTaken: z.number().int().min(0).max(600).optional(),
  }),
});

const generateChallengeSchema = z.object({
  body: z.object({
    levelId: z.string().uuid(),
  }),
});

const hintPurchaseSchema = z.object({
  body: z.object({
    sessionId: z.string().uuid(),
    hintType: z.enum(['HINT_1', 'HINT_2', 'HINT_3', 'REVEAL_LETTER']),
    levelId: z.string().uuid().optional(),
  }),
});

module.exports = {
  startSessionSchema,
  submitDrawingSchema,
  timeoutSchema,
  generateChallengeSchema,
  hintPurchaseSchema,
};

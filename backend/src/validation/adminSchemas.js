const { z } = require('zod');

const listUsersSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
    page: z.coerce.number().int().min(1).optional(),
    pageSize: z.coerce.number().int().min(1).max(100).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

const createChallengeSchema = z.object({
  body: z.object({
    word: z.string().min(1).max(64),
    clue: z.string().min(1).max(500),
    hint1: z.string().max(300).optional(),
    hint2: z.string().max(300).optional(),
    hint3: z.string().max(300).optional(),
    difficulty: z.enum(['easy', 'medium', 'hard', 'expert']),
    category: z.string().max(64).optional(),
  }),
});

const updateConfigSchema = z.object({
  body: z.object({
    value: z.union([z.string(), z.number(), z.boolean()]),
  }),
});

module.exports = { listUsersSchema, createChallengeSchema, updateConfigSchema };

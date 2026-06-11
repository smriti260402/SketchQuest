const { z } = require('zod');

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const uuidParam = z.object({
  id: z.string().uuid(),
});

function parsePagination(query, defaultSize = 20) {
  const parsed = paginationSchema.safeParse({
    page: query.page ?? 1,
    pageSize: query.pageSize ?? query.limit ?? defaultSize,
  });
  if (!parsed.success) {
    const err = new Error('Invalid pagination parameters');
    err.status = 400;
    throw err;
  }
  const { page, pageSize } = parsed.data;
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

module.exports = { paginationSchema, uuidParam, parsePagination };

/** Cuts one page out of a full list, in the API's shape. */
export const pageOf = <T>(rows: T[], page: number, limit: number) => ({
  data: rows.slice((page - 1) * limit, page * limit),
  meta: {
    page,
    limit,
    total: rows.length,
    totalPages: Math.max(1, Math.ceil(rows.length / limit)),
  },
});

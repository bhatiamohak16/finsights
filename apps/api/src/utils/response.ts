export const successResponse = <T>(data: T, meta?: { total?: number; cursor?: string | null; page?: number }) => ({
  success: true,
  data,
  meta
});

export const errorResponse = (code: string, message: string) => ({
  success: false,
  error: { code, message }
});

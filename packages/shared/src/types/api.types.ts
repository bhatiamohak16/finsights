export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: {
    total?: number;
    cursor?: string | null;
    page?: number;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

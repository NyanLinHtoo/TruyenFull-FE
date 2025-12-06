// Common API response types
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
  code: number;
}

export interface PaginationMeta {
  total_count: number;
  total_pages: number;
  current_page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  total_count: number;
  total_pages: number;
  current_page: number;
  limit: number;
  data: T[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ApiError {
  message: string;
  code?: string;
  status: number;
  details?: Record<string, unknown> | string | null;
}

// Request/Response base interfaces
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

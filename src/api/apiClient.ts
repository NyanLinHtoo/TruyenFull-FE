import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import { getAuthToken } from '../utils/auth';
import type { ApiError, ApiResponse } from '../types/api';

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:10271';

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // Add auth token if available
        const token = this.getAuthToken();
        if (token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add request timestamp for debugging
        console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
          params: config.params,
          data: config.data,
          headers: config.headers,
        });

        return config;
      },
      (error: unknown) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, {
          status: response.status,
          data: response.data,
        });
        return response;
      },
      (error: unknown) => {
        const apiError = this.handleError(error);
        console.error('❌ API Error:', apiError);
        return Promise.reject(apiError);
      }
    );
  }

  private handleError(error: unknown): ApiError {
    // Check if it's an axios error
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as {
        response?: { status: number; data?: { message?: string; code?: string } };
        request?: unknown;
        message?: string;
      };

      if (axiosError.response) {
        // Server responded with error status
        return {
          message: axiosError.response.data?.message || 'Server error occurred',
          status: axiosError.response.status,
          code: axiosError.response.data?.code,
          details: axiosError.response.data,
        };
      } else if (axiosError.request) {
        // Request was made but no response received
        return {
          message: 'Network error - no response from server',
          status: 0,
          code: 'NETWORK_ERROR',
          details: null,
        };
      }
    }

    // Something else happened
    return {
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
      status: 0,
      code: 'UNKNOWN_ERROR',
      details: null,
    };
  }

  public getAuthToken(): string | null {
    // Use the utility function that gets token from cookies
    return getAuthToken();
  }

  public useAuth = () => {
    const info = Cookies.get("info");
    if (!info){
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user) {
        return user;
      }
    } else {
      try {
        return JSON.parse(info)?.user || null;
      } catch {
        return null;
      }
    }
  }

  // Helper method to detect if response is in ApiResponse format
  private isApiResponseFormat<T>(data: unknown): data is ApiResponse<T> {
    return (
      data !== null &&
      typeof data === 'object' &&
      'success' in data &&
      'message' in data &&
      'data' in data
    );
  }

  // Dynamic methods that handle both ApiResponse and direct response formats
  public async getDynamic<T = unknown>(
    url: string,
    params?: Record<string, unknown>,
    config?: AxiosRequestConfig
  ): Promise<T | ApiResponse<T>> {
    const response = await this.client.get(url, {
      params,
      ...config,
    });
    
    // Check if response is in ApiResponse format
    if (this.isApiResponseFormat<T>(response.data)) {
      return response.data as ApiResponse<T>;
    }
    
    // Return direct data
    return response.data as T;
  }

  public async postDynamic<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T | ApiResponse<T>> {
    const response = await this.client.post(url, data, config);
    
    // Check if response is in ApiResponse format
    if (this.isApiResponseFormat<T>(response.data)) {
      return response.data as ApiResponse<T>;
    }
    
    // Return direct data
    return response.data as T;
  }

  public async putDynamic<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T | ApiResponse<T>> {
    const response = await this.client.put(url, data, config);
    
    // Check if response is in ApiResponse format
    if (this.isApiResponseFormat<T>(response.data)) {
      return response.data as ApiResponse<T>;
    }
    
    // Return direct data
    return response.data as T;
  }

  public async patchDynamic<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T | ApiResponse<T>> {
    const response = await this.client.patch(url, data, config);
    
    // Check if response is in ApiResponse format
    if (this.isApiResponseFormat<T>(response.data)) {
      return response.data as ApiResponse<T>;
    }
    
    // Return direct data
    return response.data as T;
  }

  public async deleteDynamic<T = unknown>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T | ApiResponse<T>> {
    const response = await this.client.delete(url, config);
    
    // Check if response is in ApiResponse format
    if (this.isApiResponseFormat<T>(response.data)) {
      return response.data as ApiResponse<T>;
    }
    
    // Return direct data
    return response.data as T;
  }

  // Public methods (existing - for backwards compatibility)
  public async get<T = unknown>(
    url: string,
    params?: Record<string, unknown>,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url, {
      params,
      ...config,
    });
    return response.data;
  }

  public async post<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async put<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async patch<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    const response = await this.client.patch<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async delete<T = unknown>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  // File upload method
  public async upload<T = unknown>(
    url: string,
    file: File,
    data?: Record<string, unknown>,
    onUploadProgress?: (progressEvent: { loaded: number; total?: number }) => void
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    if (data) {
      Object.keys(data).forEach((key) => {
        const value = data[key];
        formData.append(key, typeof value === 'string' ? value : String(value));
      });
    }

    const response = await this.client.post<ApiResponse<T>>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });

    return response.data;
  }

  // Method to update auth token
  public setAuthToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  // Method to clear auth token
  public clearAuthToken(): void {
    localStorage.removeItem('authToken');
    Cookies.remove("info");
  }

  // Method to get base URL
  public getBaseURL(): string {
    return this.baseURL;
  }
}

// Create and export singleton instance
export const apiClient = new ApiClient();
export default apiClient;

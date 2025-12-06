import { apiClient } from '../apiClient';
import { type ApiResponse, type LoginBody, type RegisterBody, type UserResponse,  type ForgotPasswordBody, type ResetPasswordBody, type UploadAvatarResponse } from '../../types/api';

// Direct API response types (not wrapped in ApiResponse)
export interface DirectLoginResponse {
  token: string;
  user: UserResponse;
}

export interface DirectForgotPasswordResponse {
  message: string;
}

export interface DirectResetPasswordResponse {
  message: string;
}

export interface DirectRegisterResponse {
  token: string;
  user: UserResponse;
}

export interface DirectErrorResponse {
  error: string;
}

export class AuthApi {
  private basePath = '/auth';

  // Login - handles both ApiResponse and direct response formats
  async login(body?: LoginBody): Promise<DirectLoginResponse | DirectErrorResponse> {
    try {
      const response = await apiClient.postDynamic<DirectLoginResponse>(this.basePath + "/login", body);
      
      // Check if it's an ApiResponse format
      if (response && typeof response === 'object' && 'success' in response) {
        const apiResponse = response as ApiResponse<DirectLoginResponse>;
        if (apiResponse.success && apiResponse.data) {
          return apiResponse.data;
        } else {
          return { error: apiResponse.message || 'Login failed' };
        }
      }
      
      // Direct response format
      return response as DirectLoginResponse;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { error?: string } } };
        if (axiosError.response?.data?.error) {
          return { error: axiosError.response.data.error };
        }
      }
      return { error: 'Login failed' };
    }
  }

  // Register - handles both ApiResponse and direct response formats
  async register(body?: RegisterBody): Promise<DirectRegisterResponse | DirectErrorResponse> {
    try {
      const response = await apiClient.postDynamic<DirectRegisterResponse>(this.basePath + "/register", body);
      
      // Check if it's an ApiResponse format
      if (response && typeof response === 'object' && 'success' in response) {
        const apiResponse = response as ApiResponse<DirectRegisterResponse>;
        if (apiResponse.success && apiResponse.data) {
          return apiResponse.data;
        } else {
          return { error: apiResponse.message || 'Registration failed' };
        }
      }
      
      // Direct response format
      return response as DirectRegisterResponse;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { error?: string } } };
        if (axiosError.response?.data?.error) {
          return { error: axiosError.response.data.error };
        }
      }
      return { error: 'Registration failed' };
    }
  }

  // Get me - uses standard ApiResponse format
  async getme(): Promise<ApiResponse<UserResponse>> {
    return apiClient.get(this.basePath + "/me");
  }

  // Update profile - sends profile data and returns updated user
  async updateProfile(profileData: {
    username?: string;
    email?: string;
    full_name?: string;
    avatar?: string;
  }): Promise<ApiResponse<UserResponse>> {
    return apiClient.post(this.basePath + "/update", profileData);
  }

  async forgotPassword(body?: ForgotPasswordBody): Promise<DirectForgotPasswordResponse | DirectErrorResponse> {
    try {
      const response = await apiClient.postDynamic<DirectForgotPasswordResponse>(this.basePath + "/forgot-password", body);

      // Check if it's an ApiResponse format
      if (response && typeof response === 'object' && 'success' in response) {
        const apiResponse = response as ApiResponse<DirectForgotPasswordResponse>;
        if (apiResponse.success && apiResponse.data) {
          return apiResponse.data;
        } else {
          return { error: apiResponse.message || 'Forgot password failed' };
        }
      }

      // Direct response format
      return response as DirectForgotPasswordResponse;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { error?: string } } };
        if (axiosError.response?.data?.error) {
          return { error: axiosError.response.data.error };
        }
      }
      return { error: 'Forgot password failed' };
    }
  }

  async uploadAvatar(avatarFile: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', avatarFile);

    return apiClient.post("/api/uploads/avatar", formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  // Reset password - handles both ApiResponse and direct response formats
  async resetPassword(body?: ResetPasswordBody): Promise<DirectResetPasswordResponse | DirectErrorResponse> {
    try {
      const response = await apiClient.postDynamic<DirectResetPasswordResponse>(this.basePath + "/reset-password", body);

      // Check if it's an ApiResponse format
      if (response && typeof response === 'object' && 'success' in response) {
        const apiResponse = response as ApiResponse<DirectResetPasswordResponse>;
        if (apiResponse.success && apiResponse.data) {
          return apiResponse.data;
        } else {
          return { error: apiResponse.message || 'Reset password failed' };
        }
      }

      // Direct response format
      return response as DirectResetPasswordResponse;
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { error?: string } } };
        if (axiosError.response?.data?.error) {
          return { error: axiosError.response.data.error };
        }
      }
      return { error: 'Reset password failed' };
    }
  }

  async changePassword(body: { oldPassword: string; newPassword: string }): Promise<ApiResponse<UserResponse>> {
    return apiClient.post(this.basePath + "/change-password", body);
  }

  // async uploadAvatar(formData: FormData): Promise<any> {
  //   return apiClient.post("/api/uploads/avatar", formData, {
  //     headers: {
  //       'Content-Type': 'multipart/form-data',
  //     },
  //   });
  // }

}

export const authApi = new AuthApi();

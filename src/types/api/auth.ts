// Search and filter types
export interface LoginBody {
  username?: string;
  password?: string;
}

export interface ForgotPasswordBody {
  email?: string;
}

export interface ResetPasswordBody {
  token?: string;
  new_password?: string;
}

export interface LoginResponse {
  token?: string;
  user?: UserResponse; //Record<string, any>;
};

export interface RegisterBody {
  email?: string;
  username?: string;
  password?: string;
}

export interface RegisterResponse {
  token?: string;
  user?: UserResponse;// Record<string, any>;
};


export interface UserResponse {
  id: number;
  username: string;
  email: string;
  user_type: string;
  account_status: string;
  roles: string[]; // Required roles array
  password?: string;
  full_name?: string;
  avatar?: string;
  created_at?: string;
  updated_at?: string;
  google_id?: string;
}

export interface UploadAvatarResponse {
  path: string;
}
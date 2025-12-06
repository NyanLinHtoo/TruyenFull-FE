import Cookies from 'js-cookie';

const TOKEN_COOKIE_NAME = 'authToken';

// Helper function to get token for API calls
export const getAuthToken = (): string | null => {
  // Get token from localStorage, sessionStorage, or your auth store
  const token = localStorage.getItem('authToken')
  if (token) {
    return token;
  } else {
    const info = Cookies.get("info");
    if (info) {
      const { token } = JSON.parse(info);
      if (token) {
        return token;
      }
    }
    // If no token found, return null
    return null;
  }
};

// Cookie configuration
export const COOKIE_OPTIONS = {
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'strict' as const,
  expires: 7, // 7 days
};

export { TOKEN_COOKIE_NAME };
export const USER_COOKIE_NAME = 'user_data';

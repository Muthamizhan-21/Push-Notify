import axios from 'axios';

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  message: {
    home_page: string;
  };
}

interface LogoutResponse {
  message: 'ok';
}

interface TokenResponse {
  message: {
    csrf_token: string;
  };
}

class Auth {
  private static instance: Auth;
  private csrfToken: string | null = null;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: unknown) => void;
    reject: (reason?: any) => void;
  }> = [];

  private constructor() {
    // Configure axios defaults
    axios.defaults.withCredentials = true;
    axios.defaults.headers.common['Accept'] = 'application/json';
    axios.defaults.headers.common['Content-Type'] = 'application/json';
    
    // Initialize axios interceptors
    this.setupInterceptors();
  }

  public static getInstance(): Auth {
    if (!Auth.instance) {
      Auth.instance = new Auth();
    }
    return Auth.instance;
  }

  private setupInterceptors() {
    axios.interceptors.request.use(
      (config) => {
        // Add CSRF token to headers if available
        if (this.csrfToken) {
          config.headers['X-Frappe-CSRF-Token'] = this.csrfToken;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Handle 401 (Unauthorized) errors
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // If already refreshing, queue the failed request
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                originalRequest.headers['X-Frappe-CSRF-Token'] = token;
                return axios(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            // Attempt to refresh the session
            const token = await this.refreshSession();
            
            // Process failed queue
            this.processFailedQueue(null, token);
            
            // Retry the original request
            originalRequest.headers['X-Frappe-CSRF-Token'] = token;
            return axios(originalRequest);
          } catch (refreshError) {
            // Process failed queue with error
            this.processFailedQueue(refreshError, null);
            
            // Clear session and redirect to login
            this.clearSession();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processFailedQueue(error: any, token: string | null) {
    this.failedQueue.forEach((promise) => {
      if (error) {
        promise.reject(error);
      } else {
        promise.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  private async refreshSession(): Promise<string> {
    try {
      // First try to get the token from the custom endpoint
      const response = await axios.get('/api/method/pushnotify.api.token.get_csrf_token');
      
      // Extract token from Frappe's response format
      const token = response.data?.message?.csrf_token;
      if (!token) {
        throw new Error('No CSRF token in response');
      }

      // Validate token format
      if (typeof token !== 'string' || token.length === 0) {
        throw new Error('Invalid CSRF token format');
      }
      
      this.csrfToken = token;
      sessionStorage.setItem('csrf_token', token);
      return token;
    } catch (error) {
      console.error('Failed to refresh session:', error);
      // Clear session on refresh failure
      this.clearSession();
      throw error;
    }
  }

  public async login(credentials: LoginCredentials): Promise<void> {
    try {
      // Configure axios for the login request
      const loginResponse = await axios.post<LoginResponse>(
        '/api/method/login',
        {
          usr: credentials.username,
          pwd: credentials.password,
        }
      );

      if (!loginResponse.data?.message) {
        throw new Error('Invalid login response');
      }

      // After successful login, get CSRF token
      await this.refreshSession();
    } catch (error) {
      console.error('Login failed:', error);
      this.clearSession();
      throw error;
    }
  }

  public async logout(): Promise<void> {
    try {
      // Call Frappe's logout endpoint
      await axios.post<LogoutResponse>('/api/method/logout');
      this.clearSession();
    } catch (error) {
      console.error('Logout failed:', error);
      // Clear session even if logout fails
      this.clearSession();
      throw error;
    }
  }

  private clearSession() {
    this.csrfToken = null;
    sessionStorage.removeItem('csrf_token');
  }

  public async checkSession(): Promise<boolean> {
    try {
      // Check if we have a valid authenticated session by checking current user
      const response = await axios.get('/api/method/frappe.auth.get_logged_user');
      const user = response.data?.message;
      
      // Consider authenticated only if we have a non-guest user
      const isAuthenticated = user && user !== 'Guest';
      
      if (isAuthenticated) {
        // If authenticated, ensure we have a valid CSRF token
        await this.refreshSession();
      } else {
        this.clearSession();
      }
      
      return isAuthenticated;
    } catch (error) {
      this.clearSession();
      return false;
    }
  }

  public getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (this.csrfToken) {
      headers['X-Frappe-CSRF-Token'] = this.csrfToken;
    }

    return headers;
  }

  // Initialize session from storage (call this when app starts)
  public initializeSession() {
    const storedToken = sessionStorage.getItem('csrf_token');
    if (storedToken) {
      this.csrfToken = storedToken;
    }
  }
}

export default Auth.getInstance();

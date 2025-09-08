import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, User, LoginRequest, RegisterRequest, VerifyPhoneRequest, AuthResponse } from '@/types/auth';

interface AuthStore extends AuthState {
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (userData: RegisterRequest) => Promise<AuthResponse>;
  verifyPhone: (data: VerifyPhoneRequest) => Promise<AuthResponse>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginRequest): Promise<AuthResponse> => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
          });

          const data: AuthResponse = await response.json();

          if (data.success && data.user) {
            set({
              user: data.user,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            if (data.token) {
              localStorage.setItem('authToken', data.token);
            }
          } else {
            set({
              isLoading: false,
              error: data.message || 'Login failed',
            });
          }

          return data;
        } catch (error) {
          const errorMessage = 'Network error occurred';
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      register: async (userData: RegisterRequest): Promise<AuthResponse> => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
          });

          const data: AuthResponse = await response.json();

          if (!data.success) {
            set({
              isLoading: false,
              error: data.message || 'Registration failed',
            });
          } else {
            set({
              isLoading: false,
              error: null,
            });
          }

          return data;
        } catch (error) {
          const errorMessage = 'Network error occurred';
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      verifyPhone: async (data: VerifyPhoneRequest): Promise<AuthResponse> => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch('/api/auth/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
          });

          const result: AuthResponse = await response.json();

          if (result.success && result.user) {
            set({
              user: result.user,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            if (result.token) {
              localStorage.setItem('authToken', result.token);
            }
          } else {
            set({
              isLoading: false,
              error: result.message || 'Phone verification failed',
            });
          }

          return result;
        } catch (error) {
          const errorMessage = 'Network error occurred';
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      logout: () => {
        localStorage.removeItem('authToken');
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        });
      },

      setUser: (user: User | null) => {
        set({
          user,
          isAuthenticated: !!user,
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
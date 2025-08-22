import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthTokens, OCRResponse } from '@/types';
import { authAPI } from '@/lib/api';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  // Authentication actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (data: any) => Promise<boolean>;
  requestVerification: (email: string) => Promise<boolean>;
  verifyAndPrepareSignup: (token: string) => Promise<{ success: boolean; email?: string; message?: string; isInvitation?: boolean; role?: string; organizationName?: string; organizationId?: string }>;
  uploadDocument: (file: File, token: string) => Promise<{ success: boolean; documentId?: string; extractedData?: OCRResponse; message?: string }>;
  prefillFromDocument: (token: string, documentId: string) => Promise<boolean>;
  
  // User management
  getCurrentUser: () => Promise<void>;
  updateUser: (user: User) => void;
  
  // State management
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Auth initialization
  initializeAuth: () => boolean;
  
  // Onboarding status check
  checkOnboardingStatusAndRedirect: () => Promise<any>;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Initialize auth state from localStorage
      initializeAuth: () => {
        try {
          const accessToken = localStorage.getItem('accessToken');
          const refreshToken = localStorage.getItem('refreshToken');
          const userStr = localStorage.getItem('user');
          
          console.log('🔐 initializeAuth - localStorage data:', { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken, 
            hasUser: !!userStr 
          });
          
          if (accessToken && userStr) {
            const user = JSON.parse(userStr);
            console.log('🔐 initializeAuth - Setting user state:', user);
            set({
              user,
              tokens: { accessToken, refreshToken: refreshToken || accessToken, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() },
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            return true;
          }
          console.log('🔐 initializeAuth - No valid auth data found');
          return false;
        } catch (error) {
          console.error('Error initializing auth from localStorage:', error);
          return false;
        }
      },

      // Authentication actions
      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await authAPI.login({ email, password });
          
          // Backend returns direct response: { message, accessToken, refreshToken, expiresAt, user }
          if (response.accessToken && response.user) {
            const { user, accessToken, refreshToken, expiresAt } = response;
            
            // Store tokens in localStorage
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(user));
            
            set({
              user,
              tokens: { accessToken, refreshToken, expiresAt },
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            // Check onboarding status immediately after successful login
            // This will redirect user to the appropriate page based on their status
            const onboardingStatus = await get().checkOnboardingStatusAndRedirect();
            
            if (onboardingStatus) {
              // Handle redirect based on onboarding status
              if (onboardingStatus.organizationStatus === 'COMPLETED' && onboardingStatus.planSelected) {
                // User has completed everything - redirect to dashboard
                console.log('✅ Login - Onboarding completed, redirecting to dashboard');
                window.location.href = '/dashboard';
              } else if (onboardingStatus.organizationStatus === 'COMPLETED' && !onboardingStatus.planSelected) {
                // User has completed organization but not plan - redirect to plans
                console.log('✅ Login - Organization completed, redirecting to plan selection');
                window.location.href = '/plans';
              } else if (onboardingStatus.profileSetupStatus === 'COMPLETED' && onboardingStatus.organizationStatus !== 'COMPLETED') {
                // User has completed profile but not organization - redirect to onboarding
                console.log('⏳ Login - Profile completed, redirecting to organization setup');
                window.location.href = '/onboarding';
              } else {
                // User still needs to complete profile - redirect to signup completion
                console.log('⏳ Login - Profile not completed, redirecting to signup completion');
                window.location.href = '/sign-up/complete';
              }
            } else {
              // Fallback - redirect to onboarding
              console.log('⚠️ Login - Could not determine onboarding status, redirecting to onboarding');
              window.location.href = '/onboarding';
            }
            
            return true;
          } else {
            set({
              isLoading: false,
              error: 'Login failed - invalid response format',
            });
            return false;
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.error || error.message || 'Login failed',
          });
          return false;
        }
      },

      logout: () => {
        // Clear localStorage
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        // Reset state
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },

      signup: async (data: any) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await authAPI.signup(data);
          
          // Backend returns direct response: { message, token, user }
          if (response.token && response.user) {
            const { user, token: accessToken } = response;
            
            // Store tokens
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('user', JSON.stringify(user));
            
            set({
              user,
              tokens: { accessToken, refreshToken: accessToken, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() },
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            return true;
          } else {
            set({
              isLoading: false,
              error: 'Signup failed - invalid response format',
            });
            return false;
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.error || error.message || 'Signup failed',
          });
          return false;
        }
      },

      requestVerification: async (email: string) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await authAPI.requestVerification(email);
          
          // If we get a response (even without success: true), consider it successful
          // The backend might return success with just a status 200
          if (response && (response.success || response.message)) {
            set({ isLoading: false, error: null });
            return true;
          } else {
            set({
              isLoading: false,
              error: response.error || response.message || 'Failed to send verification email',
            });
            return false;
          }
        } catch (error: any) {
          // If the error response has a successful status, consider it successful
          if (error.response && (error.response.status === 200 || error.response.status === 201)) {
            set({ isLoading: false, error: null });
            return true;
          }
          
          set({
            isLoading: false,
            error: error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to send verification email',
          });
          return false;
        }
      },

      verifyAndPrepareSignup: async (token: string): Promise<{ success: boolean; email?: string; message?: string; isInvitation?: boolean; role?: string; organizationName?: string; organizationId?: string }> => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await authAPI.verifyAndPrepareSignup(token);
          
          // The backend returns { email, message, isInvitation?, role?, organizationName? } directly
          if (response.email && response.message) {
            set({ isLoading: false, error: null });
            return { 
              success: true, 
              email: response.email, 
              message: response.message,
              isInvitation: response.isInvitation,
              role: response.role,
              organizationName: response.organizationName,
              organizationId: response.organizationId,
            };
          } else {
            set({
              isLoading: false,
              error: 'Token verification failed - invalid response format',
            });
            return { success: false, message: 'Token verification failed - invalid response format' };
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.error || error.message || 'Token verification failed';
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      uploadDocument: async (file: File, token: string): Promise<{ success: boolean; documentId?: string; extractedData?: OCRResponse; message?: string }> => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await authAPI.uploadDocument(file, token);
          
          // The backend returns { documentId, message, extractedData, fileUrl } directly
          if (response.documentId && response.message && response.extractedData) {
            set({ isLoading: false, error: null });
            // Store the documentId and extracted data for the next step
            if (typeof window !== 'undefined') {
              localStorage.setItem('signupDocumentId', response.documentId);
              localStorage.setItem('signupExtractedData', JSON.stringify(response.extractedData));
            }
            return { 
              success: true, 
              documentId: response.documentId, 
              extractedData: response.extractedData,
              message: response.message 
            };
          } else {
            set({
              isLoading: false,
              error: 'Document upload failed - invalid response format',
            });
            return { success: false, message: 'Document upload failed - invalid response format' };
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.error || error.message || 'Document upload failed';
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      prefillFromDocument: async (token: string, documentId: string) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await authAPI.extractDocumentData(documentId);
          
          if (response.success) {
            set({ isLoading: false, error: null });
            return true;
          } else {
            set({
              isLoading: false,
              error: response.error || 'Failed to extract document data',
            });
            return false;
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.error || error.message || 'Failed to extract document data',
          });
          return false;
        }
      },

      // User management
      getCurrentUser: async () => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await authAPI.getProfile();
          
          if (response.success && response.data) {
            set({
              user: response.data as User,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
          } else {
            set({
              isLoading: false,
              error: response.error || 'Failed to get user profile',
            });
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.error || error.message || 'Failed to get user profile',
          });
        }
      },

      updateUser: (user: User) => {
        set({ user });
        localStorage.setItem('user', JSON.stringify(user));
      },

      // State management
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      setError: (error: string | null) => set({ error }),
      clearError: () => set({ error: null }),

      // Onboarding status check and redirection
      checkOnboardingStatusAndRedirect: async (): Promise<any> => {
        try {
          const accessToken = localStorage.getItem('accessToken');
          if (!accessToken) return null;

          // Check onboarding status
          const response = await fetch('/api/auth/check-onboarding-status', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            console.log('🔍 Login - Onboarding status check:', data);
            return data;
          }
          return null;
        } catch (error) {
          console.error('Error checking onboarding status during login:', error);
          return null;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

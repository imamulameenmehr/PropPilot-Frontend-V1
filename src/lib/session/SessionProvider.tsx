'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Organization, UserRole, Capability } from '@/types';
import { createCapabilityChecker } from '@/lib/rbac/policy';

interface SessionData {
  user: User;
  organization: Organization | null;
  role: UserRole;
  capabilities: Capability[];
  scopes: {
    organizationIds?: string[];
    propertyIds?: string[];
    tenantId?: string;
    vendorId?: string;
  };
  onboardingStatus: {
    profileSetupStatus: 'PENDING' | 'COMPLETED';
    organizationStatus: 'PENDING' | 'COMPLETED';
    planSelected: boolean;
  };
}

interface SessionContextType {
  // Core session data
  sessionData: SessionData | null;
  isLoading: boolean;
  error: string | null;
  
  // Auth state
  isAuthenticated: boolean;
  
  // Capability checking
  can: (capability: Capability) => boolean;
  canAny: (capabilities: Capability[]) => boolean;
  canAll: (capabilities: Capability[]) => boolean;
  
  // Actions
  refreshSession: () => Promise<void>;
  logout: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

interface SessionProviderProps {
  children: React.ReactNode;
}

export function SessionProvider({ children }: SessionProviderProps) {
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Single comprehensive session fetch
  const fetchSession = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      // Check for access token
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        console.log('🔐 Session - No access token, user not authenticated');
        setSessionData(null);
        setIsLoading(false);
        return;
      }

      console.log('🔐 Session - Fetching complete session data...', { 
        path: window.location.pathname,
        hasToken: !!accessToken 
      });

      // Single API call to get everything
      const response = await fetch('/api/auth/session-complete', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          console.log('🔐 Session - Token invalid, clearing auth');
          clearAuthData();
          setSessionData(null);
          setIsLoading(false);
          return;
        }
        throw new Error(`Session fetch failed: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.data) {
        console.log('🔐 Session - Complete session loaded:', data.data);
        setSessionData(data.data);
      } else {
        throw new Error(data.message || 'Invalid session response');
      }
    } catch (err: any) {
      console.error('🔐 Session - Error fetching session:', err);
      setError(err.message || 'Failed to load session');
      setSessionData(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Clear auth data helper
  const clearAuthData = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  };

  // Initialize session on mount
  useEffect(() => {
    fetchSession();
  }, []);

  // Handle routing based on session state
  useEffect(() => {
    if (isLoading) return; // Wait for session to load

    if (!sessionData) {
             // No session - redirect to login if not already there (but allow public pages)
       if (window.location.pathname !== '/' &&
           window.location.pathname !== '/login' && 
           !window.location.pathname.startsWith('/sign-up') &&
           !window.location.pathname.startsWith('/signup') &&
           !window.location.pathname.startsWith('/forgot-password') &&
           !window.location.pathname.startsWith('/reset-password') &&
           !window.location.pathname.startsWith('/continue-onboarding')) {
        console.log('🔐 Session - No session, redirecting to login');
        router.push('/login');
      }
      return;
    }

    // Have session - check onboarding completion
    const { onboardingStatus } = sessionData;

    if (onboardingStatus.profileSetupStatus !== 'COMPLETED') {
      if (window.location.pathname !== '/sign-up/complete') {
        console.log('🔐 Session - Profile incomplete, redirecting to complete signup');
        router.push('/sign-up/complete');
      }
      return;
    }

    if (onboardingStatus.organizationStatus !== 'COMPLETED') {
      if (window.location.pathname !== '/onboarding') {
        console.log('🔐 Session - Organization incomplete, redirecting to onboarding');
        router.push('/onboarding');
      }
      return;
    }

    if (!onboardingStatus.planSelected) {
      if (window.location.pathname !== '/plans') {
        console.log('🔐 Session - Plan not selected, redirecting to plans');
        router.push('/plans');
      }
      return;
    }

    // Onboarding complete - ensure we're not stuck on onboarding pages
    if (window.location.pathname === '/login' || 
        window.location.pathname === '/sign-up/complete' ||
        window.location.pathname === '/onboarding' ||
        window.location.pathname === '/plans') {
      console.log('🔐 Session - Onboarding complete, redirecting to dashboard');
      router.push('/dashboard');
    }

  }, [sessionData, isLoading, router]);

  // Refresh session
  const refreshSession = async () => {
    await fetchSession();
  };

  // Logout
  const logout = () => {
    clearAuthData();
    setSessionData(null);
    setError(null);
    router.push('/login');
  };

  // Create capability checker
  const capabilityChecker = sessionData 
    ? createCapabilityChecker(sessionData.capabilities)
    : { can: () => false, canAny: () => false, canAll: () => false };

  const contextValue: SessionContextType = {
    sessionData,
    isLoading,
    error,
    isAuthenticated: !!sessionData,
    can: capabilityChecker.can,
    canAny: capabilityChecker.canAny,
    canAll: capabilityChecker.canAll,
    refreshSession,
    logout,
  };

  return (
    <SessionContext.Provider value={contextValue}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

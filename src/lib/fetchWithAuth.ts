/**
 * Authenticated fetch wrapper with automatic token refresh
 */

interface FetchWithAuthOptions extends RequestInit {
  skipAuth?: boolean;
}

class AuthenticatedFetch {
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: any) => void;
    reject: (reason: any) => void;
  }> = [];

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });
    
    this.failedQueue = [];
  }

  private async refreshToken(): Promise<string | null> {
    // Backend doesn't support refresh tokens yet, so we'll just throw an error
    // This will cause the user to be redirected to login
    throw new Error('Token refresh not supported - please login again');
  }

  private clearAuthData() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  async fetch(url: string, options: FetchWithAuthOptions = {}): Promise<Response> {
    const { skipAuth, ...fetchOptions } = options;

    // Add auth header if not skipped
    if (!skipAuth) {
      const token = localStorage.getItem('accessToken');
      if (token) {
        fetchOptions.headers = {
          ...fetchOptions.headers,
          'Authorization': `Bearer ${token}`,
        };
      }
    }

    // Make the initial request
    let response = await fetch(url, fetchOptions);

    // Handle 401 responses with token refresh
    if (response.status === 401 && !skipAuth) {
      const token = localStorage.getItem('accessToken');
      
      if (token && !this.isRefreshing) {
        this.isRefreshing = true;

        try {
          console.log('🔄 Token expired, attempting refresh...');
          const newToken = await this.refreshToken();
          
          console.log('✅ Token refreshed successfully');
          this.processQueue(null, newToken);
          
          // Retry the original request with new token
          fetchOptions.headers = {
            ...fetchOptions.headers,
            'Authorization': `Bearer ${newToken}`,
          };
          
          response = await fetch(url, fetchOptions);
        } catch (refreshError) {
          console.error('❌ Token refresh failed:', refreshError);
          this.processQueue(refreshError, null);
          this.clearAuthData();
          
          // Redirect to login
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          
          throw refreshError;
        } finally {
          this.isRefreshing = false;
        }
      } else if (this.isRefreshing) {
        // If refresh is in progress, queue this request
        return new Promise((resolve, reject) => {
          this.failedQueue.push({
            resolve: (token: string) => {
              fetchOptions.headers = {
                ...fetchOptions.headers,
                'Authorization': `Bearer ${token}`,
              };
              resolve(fetch(url, fetchOptions));
            },
            reject,
          });
        });
      } else {
        // No token or refresh failed, clear auth and redirect
        this.clearAuthData();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }

    return response;
  }
}

// Create singleton instance
const authenticatedFetch = new AuthenticatedFetch();

// Export the fetch method
export const fetchWithAuth = authenticatedFetch.fetch.bind(authenticatedFetch);

// Export a convenience method for JSON responses
export const fetchJsonWithAuth = async <T = any>(url: string, options: FetchWithAuthOptions = {}): Promise<T> => {
  const response = await fetchWithAuth(url, options);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(errorData.error || errorData.message || `HTTP ${response.status}`);
  }
  
  return response.json();
};

export default fetchWithAuth;

'use client';

import { useEffect } from 'react';

export function ApiCallMonitor() {
  useEffect(() => {
    // Monitor fetch calls
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const [url, options] = args;
      console.log('🌐 API Call:', {
        url: typeof url === 'string' ? url : url.toString(),
        method: options?.method || 'GET',
        hasAuth: !!(options?.headers as any)?.['Authorization'] || !!(options?.headers as any)?.['authorization'],
        timestamp: new Date().toISOString()
      });

      try {
        const response = await originalFetch(...args);
        
        if (!response.ok) {
          console.error('❌ API Error:', {
            url: typeof url === 'string' ? url : url.toString(),
            status: response.status,
            statusText: response.statusText,
            timestamp: new Date().toISOString()
          });
        } else {
          console.log('✅ API Success:', {
            url: typeof url === 'string' ? url : url.toString(),
            status: response.status,
            timestamp: new Date().toISOString()
          });
        }
        
        return response;
      } catch (error) {
        console.error('💥 API Network Error:', {
          url: typeof url === 'string' ? url : url.toString(),
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString()
        });
        throw error;
      }
    };

    // Cleanup on unmount
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return null;
}

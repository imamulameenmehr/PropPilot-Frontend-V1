'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function SignupRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      // Redirect to the proper verification page with the token
      router.replace(`/sign-up/verify?token=${encodeURIComponent(token)}`);
    } else {
      // If no token, redirect to the main signup page
      router.replace('/sign-up');
    }
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Redirecting...
        </h1>
        
        <p className="text-gray-600">
          Please wait while we redirect you to the verification page...
        </p>
      </div>
    </div>
  );
}

export default function SignupRedirectPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Loading...
          </h1>
          
          <p className="text-gray-600">
            Please wait while we load the page...
          </p>
        </div>
      </div>
    }>
      <SignupRedirectContent />
    </Suspense>
  );
}

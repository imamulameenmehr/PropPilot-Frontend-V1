'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { CheckCircle, AlertCircle, ArrowRight, Building2 } from 'lucide-react';

function VerifyEmailPageContent() {
  const [isVerifying, setIsVerifying] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyAndPrepareSignup } = useAuthStore();

  useEffect(() => {
    const token = searchParams.get('token');
    const emailParam = searchParams.get('email');
    
    console.log('🔍 Verify page - Starting verification with token:', token);
    
    if (!token) {
      console.log('❌ Verify page - No token found');
      setError('Invalid verification link. Please check your email and try again.');
      setIsVerifying(false);
      return;
    }

    if (emailParam) {
      setEmail(emailParam);
    }

    const verifyToken = async () => {
      try {
        console.log('🔍 Verify page - Calling verifyAndPrepareSignup...');
        const result = await verifyAndPrepareSignup(token);
        
        console.log('🔍 Verify page - API result:', result);
        
        if (result.success) {
          console.log('✅ Verify page - Verification successful!');
          setIsVerified(true);
          // Store token for next step
          localStorage.setItem('signupToken', token);
          // Store the email returned from the backend
          if (result.email) {
            localStorage.setItem('signupEmail', result.email);
            setEmail(result.email);
          }
          
          // Store verification data to determine flow
          localStorage.setItem('verificationData', JSON.stringify({
            isInvitation: result.isInvitation || false,
            role: result.role || null,
            organizationName: result.organizationName || null,
            organizationId: result.organizationId || null,
          }));
        } else {
          console.log('❌ Verify page - Verification failed:', result.message);
          setError(result.message || 'Verification failed. The link may have expired or is invalid.');
        }
      } catch (err) {
        console.error('Verification error:', err);
        setError('An unexpected error occurred. Please try again.');
      } finally {
        setIsVerifying(false);
      }
    };

    verifyToken();
  }, [searchParams, verifyAndPrepareSignup]);

  const handleContinue = () => {
    // Check if this was an invitation token from localStorage
    const verificationData = localStorage.getItem('verificationData');
    if (verificationData) {
      try {
        const parsed = JSON.parse(verificationData);
        if (parsed.isInvitation) {
          // Redirect to invitation complete page
          router.push(`/sign-up/invitation-complete?token=${encodeURIComponent(searchParams.get('token') || '')}`);
          return;
        }
      } catch (error) {
        console.error('Error parsing verification data:', error);
      }
    }
    
    // Default to OCR page for regular signups
    router.push('/sign-up/ocr');
  };

  const handleResend = () => {
    router.push('/sign-up');
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Verifying Your Email
          </h1>
          
          <p className="text-gray-600">
            Please wait while we verify your email address...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Verification Failed
          </h1>
          
          <p className="text-gray-600 mb-6">
            {error}
          </p>
          
          <button
            onClick={handleResend}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (isVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Email Verified!
          </h1>
          
          <p className="text-gray-600 mb-6">
            Your email has been successfully verified. You can now continue with your registration.
          </p>
          
          <button
            onClick={handleContinue}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
          >
            <span>
              {(() => {
                const verificationData = localStorage.getItem('verificationData');
                if (verificationData) {
                  try {
                    const parsed = JSON.parse(verificationData);
                    if (parsed.isInvitation) {
                      return 'Complete Profile';
                    }
                  } catch (error) {
                    // Fall back to default
                  }
                }
                return 'Continue to Document Upload';
              })()}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default function VerifyEmailPage() {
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
            Please wait while we load the verification page...
          </p>
        </div>
      </div>
    }>
      <VerifyEmailPageContent />
    </Suspense>
  );
}

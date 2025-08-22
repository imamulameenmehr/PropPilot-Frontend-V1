'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ContinueOnboarding() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/auth/continue-onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();
      
      console.log('Response data:', data); // Debug log
      console.log('Response status:', response.status); // Debug log

      if (response.ok) {
        // If org completed but no plan selected → plans
        if (data.hasCompletedOnboarding && data.organizationStatus === 'COMPLETED' && !data.planSelected) {
          toast({
            title: 'Organization Verified',
            description: 'Select a plan to activate your account.',
            variant: 'info',
          });
          router.push('/plans');
          return;
        }

        if (data.hasCompletedOnboarding) {
          // User has completed onboarding and plan is selected
          toast({
            title: 'Onboarding Complete',
            description: "You're all set! Redirecting to dashboard...",
            variant: 'success',
          });
          router.push('/dashboard');
          return;
        }

        if (data.hasStartedOnboarding) {
          // User has started onboarding but not completed, send continuation email
          setIsSuccess(true);
          toast({
            title: 'Email Sent!',
            description: 'Check your inbox for the onboarding continuation link.',
            variant: 'success',
          });
          return;
        }

        // User has not started onboarding yet
        toast({
          title: 'No Onboarding Progress',
          description: "You haven't started your onboarding yet. Please log in to continue your setup.",
          variant: 'warning',
        });
        router.push(`/onboarding?continue=${encodeURIComponent(email)}`);
      } else {
        // Extract error message safely
        let errorMessage = 'Failed to check onboarding status';
        console.log('Error response data:', data); // Debug log
        
        if (data && typeof data === 'object') {
          if (typeof data.error === 'string') {
            errorMessage = data.error;
          } else if (data.message && typeof data.message === 'string') {
            errorMessage = data.message;
          } else if (data.error && typeof data.error === 'object') {
            // Handle nested error objects
            console.log('Nested error object:', data.error);
            if (data.error.message && typeof data.error.message === 'string') {
              errorMessage = data.error.message;
            } else if (data.error.error && typeof data.error.error === 'string') {
              errorMessage = data.error.error;
            }
          }
        }
        
        console.log('Final error message:', errorMessage); // Debug log
        setError(errorMessage);
        
        // Show error toast with safe message
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Network error:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginInstead = () => {
    router.push('/login');
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Check Your Email! 📧
          </h1>
          
          <p className="text-gray-600 mb-6">
            We've sent you an email with a link to continue your PropPilot setup. 
            Click the link in the email to get back to where you left off.
          </p>
          
          <div className="space-y-4">
            <button
              onClick={() => {
                setIsSuccess(false);
                setEmail('');
              }}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Send Another Email
            </button>
            
            <button
              onClick={handleLoginInstead}
              className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Login Instead
            </button>
          </div>
          
          <p className="text-sm text-gray-500 mt-6">
            Didn't receive the email? Check your spam folder or try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Continue Your Setup
          </h1>
          <p className="text-gray-600">
            Enter your email to continue where you left off
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-gray-900 placeholder-gray-500 bg-white"
                placeholder="Enter your email address"
                disabled={isSubmitting}
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>{typeof error === 'string' ? error : 'An error occurred'}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Sending...
              </>
            ) : (
              <>
                Continue Setup
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={handleLoginInstead}
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            Already have an account? Login instead
          </button>
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-medium text-blue-900 mb-2">What happens next?</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• We'll check your onboarding status</li>
            <li>• Send you a continuation email if needed</li>
            <li>• Provide a direct link to continue setup</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

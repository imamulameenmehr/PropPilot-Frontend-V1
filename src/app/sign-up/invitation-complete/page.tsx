'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { validatePassword } from '@/utils';
import { User, Lock, Building2, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle, Users, Upload, FileText, Loader2, SkipForward, Sparkles } from 'lucide-react';
import { OCRResponse } from '@/types';

function InvitationCompleteContent() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    licenseNumber: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Invitation details
  const [invitationData, setInvitationData] = useState<{
    email: string;
    role: string;
    organizationName: string;
    organizationId: string;
  } | null>(null);
  
  // OCR Document Upload States
  const [extractedData, setExtractedData] = useState<OCRResponse | null>(null);
  const [showUploadSection, setShowUploadSection] = useState(true);
  const [documentProcessed, setDocumentProcessed] = useState(false);
  
  // Password strength state
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: '',
    requirements: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false
    }
  });
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signup } = useAuthStore();

  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      router.push('/sign-up');
      return;
    }

    // Verify the invitation token
    verifyInvitation(token);
    
    // Check if returning from OCR with extracted data
    const ocrData = localStorage.getItem('signupExtractedData');
    if (ocrData) {
      try {
        const parsedData = JSON.parse(ocrData);
        setExtractedData(parsedData);
        setDocumentProcessed(true);
        setShowUploadSection(false);
        
        // Pre-fill form with extracted data
        setFormData(prev => ({
          ...prev,
          firstName: parsedData.firstName || '',
          lastName: parsedData.lastName || '',
          dateOfBirth: parsedData.dateOfBirth || '',
          licenseNumber: parsedData.licenseNumber || '',
          address: parsedData.address || '',
        }));
      } catch (error) {
        console.error('Error parsing OCR data:', error);
      }
    }
  }, [token, router]);

  const verifyInvitation = async (inviteToken: string) => {
    try {
      const response = await fetch('/api/auth/verify-and-prepare-signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: inviteToken }),
      });

      const data = await response.json();

      if (response.ok && data.isInvitation) {
        setInvitationData({
          email: data.email,
          role: data.role,
          organizationName: data.organizationName,
          organizationId: data.organizationId,
        });
      } else {
        setErrors({ submit: data.error || 'Invalid invitation token' });
      }
    } catch (error) {
      setErrors({ submit: 'Failed to verify invitation. Please try again.' });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Check password strength when password field changes
    if (field === 'password') {
      checkPasswordStrength(value);
    }
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const checkPasswordStrength = (password: string) => {
    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    const score = Object.values(requirements).filter(Boolean).length;
    
    let feedback = '';
    if (score === 0) feedback = 'Very Weak';
    else if (score === 1) feedback = 'Weak';
    else if (score === 2) feedback = 'Fair';
    else if (score === 3) feedback = 'Good';
    else if (score === 4) feedback = 'Strong';
    else feedback = 'Very Strong';

    setPasswordStrength({ score, feedback, requirements });
  };

  const getPasswordStrengthColor = (score: number) => {
    if (score <= 1) return 'text-red-600 bg-red-100';
    if (score <= 2) return 'text-orange-600 bg-orange-100';
    if (score <= 3) return 'text-yellow-600 bg-yellow-100';
    if (score <= 4) return 'text-blue-600 bg-blue-100';
    return 'text-green-600 bg-green-100';
  };

  const getPasswordStrengthWidth = (score: number) => {
    return `${(score / 5) * 100}%`;
  };

  const handleSkipUpload = () => {
    setShowUploadSection(false);
    console.log('📄 User chose to skip document upload');
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else {
      const passwordValidation = validatePassword(formData.password);
      if (!passwordValidation.isValid) {
        newErrors.password = passwordValidation.errors[0];
      }
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !token || !invitationData) return;

    setIsSubmitting(true);

    try {
      // Get the document ID from localStorage if available
      const documentId = localStorage.getItem('signupDocumentId');
      
      const signupData = {
        token,
        documentId: documentId || undefined, // Include documentId if available
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: formData.dateOfBirth || undefined,
        licenseNumber: formData.licenseNumber || undefined,
        address: formData.address || undefined,
        password: formData.password,
      };

      console.log('Sending invitation signup data:', signupData);

      const success = await signup(signupData);

      if (success) {
        // Clear stored data
        localStorage.removeItem('signupToken');
        localStorage.removeItem('signupEmail');
        localStorage.removeItem('signupDocumentId');
        localStorage.removeItem('signupExtractedData');
        
        // Redirect to dashboard - the role-based dashboard will handle role-specific display
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Invitation signup error:', error);
      setErrors(prev => ({ 
        ...prev, 
        submit: 'Failed to complete signup. Please check your information and try again.' 
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!invitationData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Verifying Invitation
          </h1>
          
          <p className="text-gray-600">
            Please wait while we verify your invitation...
          </p>
          
          {errors.submit && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-red-600">{errors.submit}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Complete Your Profile
          </h1>
          <p className="text-gray-600">
            You've been invited to join <strong>{invitationData.organizationName}</strong> as a <strong>{invitationData.role.toLowerCase()}</strong>
          </p>
        </div>

        {/* Invitation Summary */}
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-6 h-6 text-blue-600" />
            <h3 className="font-semibold text-blue-900">Organization Invitation</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-blue-700">Email:</span>
              <p className="text-blue-900">{invitationData.email}</p>
            </div>
            <div>
              <span className="font-medium text-blue-700">Role:</span>
              <p className="text-blue-900 capitalize">{invitationData.role.toLowerCase()}</p>
            </div>
            <div className="md:col-span-2">
              <span className="font-medium text-blue-700">Organization:</span>
              <p className="text-blue-900">{invitationData.organizationName}</p>
            </div>
          </div>
        </div>

        {/* Optional Document Upload Quick Action */}
        {showUploadSection && !documentProcessed && (
          <div className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="w-6 h-6 text-purple-600" />
              <h3 className="font-semibold text-purple-900">Smart Form Auto-Fill (Optional)</h3>
            </div>
            <p className="text-purple-700 mb-4">
              Upload your ID or any document to automatically fill your profile information, or skip to fill manually.
            </p>
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => router.push(`/sign-up/ocr?token=${token}&returnTo=invitation-complete`)}
                className="flex-1 bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-5 h-5" />
                Upload Document & Auto-Fill
              </button>
              
              <button
                type="button"
                onClick={handleSkipUpload}
                className="bg-white text-purple-600 py-3 px-4 rounded-lg font-medium border border-purple-300 hover:border-purple-400 hover:bg-purple-50 transition-colors flex items-center justify-center gap-2"
              >
                <SkipForward className="w-5 h-5" />
                Skip & Fill Manually
              </button>
            </div>
          </div>
        )}

        {/* OCR Results Display */}
        {documentProcessed && extractedData && (
          <div className="mb-8 p-6 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <h3 className="font-semibold text-green-900">Document Processed Successfully!</h3>
            </div>
            <p className="text-green-700 mb-4">
              Your form has been auto-filled with the extracted information. You can review and edit any details below.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              {extractedData.firstName && (
                <div>
                  <span className="font-medium text-green-700">First Name:</span>
                  <p className="text-green-900">{extractedData.firstName}</p>
                </div>
              )}
              {extractedData.lastName && (
                <div>
                  <span className="font-medium text-green-700">Last Name:</span>
                  <p className="text-green-900">{extractedData.lastName}</p>
                </div>
              )}
              {extractedData.dateOfBirth && (
                <div>
                  <span className="font-medium text-green-700">Date of Birth:</span>
                  <p className="text-green-900">{extractedData.dateOfBirth}</p>
                </div>
              )}
              {extractedData.licenseNumber && (
                <div>
                  <span className="font-medium text-green-700">License Number:</span>
                  <p className="text-green-900">{extractedData.licenseNumber}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                    errors.firstName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your first name"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                    errors.lastName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your last name"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth <span className="text-gray-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="MM/DD/YYYY"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  License/ID Number <span className="text-gray-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.licenseNumber}
                  onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter license or ID number"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address <span className="text-gray-500">(Optional)</span>
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Enter your address"
              />
            </div>
          </div>

          {/* Password Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Set Your Password
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className={`w-full px-4 py-3 pr-12 border rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                      errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                
                {/* Password Strength Indicator */}
                {formData.password && (
                  <div className="mt-3 space-y-3">
                    {/* Strength Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Password Strength:</span>
                        <span className={`text-sm font-semibold px-2 py-1 rounded-full ${getPasswordStrengthColor(passwordStrength.score)}`}>
                          {passwordStrength.feedback}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            passwordStrength.score <= 1 ? 'bg-red-500' :
                            passwordStrength.score <= 2 ? 'bg-orange-500' :
                            passwordStrength.score <= 3 ? 'bg-yellow-500' :
                            passwordStrength.score <= 4 ? 'bg-blue-500' : 'bg-green-500'
                          }`}
                          style={{ width: getPasswordStrengthWidth(passwordStrength.score) }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Requirements Checklist */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className={`flex items-center gap-2 ${passwordStrength.requirements.length ? 'text-green-600' : 'text-gray-500'}`}>
                        <div className={`w-2 h-2 rounded-full ${passwordStrength.requirements.length ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        At least 8 characters
                      </div>
                      <div className={`flex items-center gap-2 ${passwordStrength.requirements.uppercase ? 'text-green-600' : 'text-gray-500'}`}>
                        <div className={`w-2 h-2 rounded-full ${passwordStrength.requirements.uppercase ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        One uppercase letter
                      </div>
                      <div className={`flex items-center gap-2 ${passwordStrength.requirements.lowercase ? 'text-green-600' : 'text-gray-500'}`}>
                        <div className={`w-2 h-2 rounded-full ${passwordStrength.requirements.lowercase ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        One lowercase letter
                      </div>
                      <div className={`flex items-center gap-2 ${passwordStrength.requirements.number ? 'text-green-600' : 'text-gray-500'}`}>
                        <div className={`w-2 h-2 rounded-full ${passwordStrength.requirements.number ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        One number
                      </div>
                      <div className={`flex items-center gap-2 ${passwordStrength.requirements.special ? 'text-green-600' : 'text-gray-500'}`}>
                        <div className={`w-2 h-2 rounded-full ${passwordStrength.requirements.special ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        One special character
                      </div>
                    </div>
                  </div>
                )}
                
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    className={`w-full px-4 py-3 pr-12 border rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                      errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                )}
              </div>
            </div>
          </div>

          {/* Submit Error Display */}
          {errors.submit && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-red-600">{errors.submit}</p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Completing Signup...
              </>
            ) : (
              <>
                Join {invitationData.organizationName}
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* Note about skipping onboarding */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <div>
              <h4 className="font-medium text-blue-900">Quick Setup</h4>
              <p className="text-sm text-blue-700">
                As an invited team member, you'll skip organization setup and go directly to your dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InvitationCompletePage() {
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
            Please wait while we load the invitation page...
          </p>
        </div>
      </div>
    }>
      <InvitationCompleteContent />
    </Suspense>
  );
}

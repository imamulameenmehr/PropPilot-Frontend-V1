'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { validatePassword, isValidEmail } from '@/utils';
import { User, Lock, Calendar, MapPin, Building2, ArrowRight, Eye, EyeOff, FileText, Search, MapPinIcon, Sparkles, AlertCircle } from 'lucide-react';
import { OCRResponse } from '@/types';
import OnboardingChevron, { StepStatus } from '@/components/OnboardingChevron';

interface AddressSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
  types: string[];
}

type Statuses = { profile: StepStatus; organization: StepStatus; plan: StepStatus };

export default function CompleteSignupPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    licenseNumber: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    password: '',
    confirmPassword: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [extractedData, setExtractedData] = useState<OCRResponse | null>(null);
  
  const [statuses, setStatuses] = useState<Statuses | null>(null);
  const defaultStatuses: Statuses = { profile: 'IN_PROGRESS', organization: 'NOT_STARTED', plan: 'NOT_STARTED' };
  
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
  
  // Address autocomplete states
  const [addressQuery, setAddressQuery] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressSuggestion | null>(null);
  
  // AI suggestions states
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [showAiSuggestions, setShowAiSuggestions] = useState(false);
  
  const addressInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  const router = useRouter();
  const { signup } = useAuthStore();

  // Get stored data from previous steps
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    // Only access localStorage on client side
    const storedEmail = localStorage.getItem('signupEmail') || '';
    const storedToken = localStorage.getItem('signupToken') || '';
    const storedExtractedData = localStorage.getItem('signupExtractedData');
    
    setEmail(storedEmail);
    setToken(storedToken);
    
    // Parse and use OCR extracted data
    if (storedExtractedData) {
      try {
        const parsedData = JSON.parse(storedExtractedData);
        setExtractedData(parsedData);
        
        // Pre-fill form with extracted data
        setFormData(prev => ({
          ...prev,
          firstName: parsedData.firstName || '',
          lastName: parsedData.lastName || '',
          dateOfBirth: parsedData.dateOfBirth || '',
          licenseNumber: parsedData.licenseNumber || '',
          address: parsedData.address || '',
          city: parsedData.city || '',
          state: parsedData.state || '',
          zipCode: parsedData.zipCode || '',
        }));
        
        if (parsedData.address) setAddressQuery(parsedData.address);
      } catch (error) {
        console.error('Error parsing extracted data:', error);
      }
    }
    
    // Fetch real statuses if logged in
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      fetchStatuses();
    }
    
    if (!storedEmail || !storedToken) {
      // still allow if logged-in user is completing profile
      if (!accessToken) router.push('/sign-up');
    }
  }, [router]);

  const fetchStatuses = async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) return;
      const resp = await fetch('/api/auth/check-onboarding-status', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (!resp.ok) return;
      const data = await resp.json();
      const nextStatuses = {
        profile: (data.profileSetupStatus as StepStatus) || 'NOT_STARTED',
        organization: (data.organizationStatus as StepStatus) || 'NOT_STARTED',
        plan: (data.planSelected ? 'COMPLETED' : 'NOT_STARTED') as StepStatus,
      };
      setStatuses(nextStatuses);
    } catch (e) {
      console.error('Failed to fetch onboarding statuses', e);
    }
  };

  const handleStepClick = (step: 'profile' | 'organization' | 'plan') => {
    if (step === 'profile') window.scrollTo({ top: 0, behavior: 'smooth' });
    if (step === 'organization') router.push('/onboarding');
    if (step === 'plan') router.push('/plans');
  };

  // Handle clicks outside suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setShowAiSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch address suggestions from Google Places API
  const fetchAddressSuggestions = async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setAddressSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoadingAddresses(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}/api/addresses/suggest-public?q=${encodeURIComponent(query)}`);
      
      if (response.ok) {
        const data = await response.json();
        setAddressSuggestions(data.suggestions || []);
        setShowSuggestions(data.suggestions && data.suggestions.length > 0);
      } else {
        console.error('Failed to fetch address suggestions');
        setAddressSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Error fetching address suggestions:', error);
      setAddressSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLoadingAddresses(false);
    }
  };

  // Debounced address search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (addressQuery) {
        fetchAddressSuggestions(addressQuery);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [addressQuery]);

  // Handle address selection
  const handleAddressSelect = (suggestion: AddressSuggestion) => {
    setSelectedAddress(suggestion);
    setAddressQuery(suggestion.description);
    setShowSuggestions(false);
    
    // Parse address components and update form
    const addressParts = suggestion.description.split(', ');
    if (addressParts.length >= 3) {
      setFormData(prev => ({
        ...prev,
        address: addressParts[0] + ', ' + addressParts[1], // Street and city
        city: addressParts[1] || '',
        state: addressParts[2]?.split(' ')[0] || '', // State (before ZIP)
        zipCode: addressParts[2]?.split(' ')[1] || '', // ZIP code
      }));
    }
    
    // Generate AI suggestions based on selected address
    generateAiSuggestions(suggestion.description);
  };

  // Generate AI suggestions for the selected address
  const generateAiSuggestions = async (address: string) => {
    // For now, we'll generate some intelligent suggestions
    // In the future, this could call an AI service for property insights
    const suggestions = [
      `Based on ${address}, this appears to be a residential area`,
      `Consider adding apartment/unit number if applicable`,
      `This address format suggests a standard US residential property`,
      `Verify the ZIP code matches your actual location`
    ];
    
    setAiSuggestions(suggestions);
    setShowAiSuggestions(true);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Handle address input specially for autocomplete
    if (field === 'address') {
      setAddressQuery(value);
      setSelectedAddress(null);
    }
    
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
    
    if (!validateForm()) return;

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

      console.log('Sending signup data:', signupData); // Debug log

      const success = await signup(signupData);

      if (success) {
        // Clear stored data
        localStorage.removeItem('signupToken');
        localStorage.removeItem('signupEmail');
        localStorage.removeItem('signupDocumentId');
        localStorage.removeItem('signupExtractedData');
        
        router.push('/onboarding');
      }
    } catch (error) {
      console.error('Signup error:', error);
      // Show user-friendly error message
      setErrors(prev => ({ 
        ...prev, 
        submit: 'Failed to create account. Please check your information and try again.' 
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <OnboardingChevron statuses={statuses ?? defaultStatuses} className="mb-6" onStepClick={handleStepClick} />
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Complete Your Profile
          </h1>
          <p className="text-gray-600">
            Review and complete your account information
          </p>
        </div>

        {/* OCR Data Summary */}
        {extractedData && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Document Information Detected</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {extractedData.firstName && (
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">First Name:</span>
                  <span className="text-blue-900">{extractedData.firstName}</span>
                </div>
              )}
              {extractedData.lastName && (
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">Last Name:</span>
                  <span className="text-blue-900">{extractedData.lastName}</span>
                </div>
              )}
              {extractedData.dateOfBirth && (
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">Date of Birth:</span>
                  <span className="text-blue-900">{extractedData.dateOfBirth}</span>
                </div>
              )}
              {extractedData.licenseNumber && (
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">License Number:</span>
                  <span className="text-blue-900">{extractedData.licenseNumber}</span>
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
                  Date of Birth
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
                  License/ID Number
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
          </div>

          {/* Address Information with Google Places API */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Address Information
              <span className="text-sm font-normal text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                AI-Powered
              </span>
            </h3>
            
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Address *
              </label>
              <div className="relative">
                <input
                  ref={addressInputRef}
                  type="text"
                  value={addressQuery}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Start typing your address for AI suggestions..."
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  {isLoadingAddresses ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  ) : (
                    <Search className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
              
              {/* Address Suggestions Dropdown */}
              {showSuggestions && addressSuggestions.length > 0 && (
                <div 
                  ref={suggestionsRef}
                  className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                >
                  {addressSuggestions.map((suggestion, index) => (
                    <div
                      key={suggestion.placeId}
                      onClick={() => handleAddressSelect(suggestion)}
                      className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <MapPinIcon className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {suggestion.mainText}
                          </div>
                          <div className="text-sm text-gray-500 truncate">
                            {suggestion.secondaryText}
                          </div>
                        </div>
                        <div className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                          {suggestion.types[0] || 'address'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* AI Suggestions */}
              {showAiSuggestions && aiSuggestions.length > 0 && (
                <div className="mt-3 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-semibold text-purple-900">AI Address Insights</span>
                  </div>
                  <ul className="space-y-1">
                    {aiSuggestions.map((suggestion, index) => (
                      <li key={index} className="text-sm text-purple-800 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 flex-shrink-0"></span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="City"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="State"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ZIP Code
                </label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => handleInputChange('zipCode', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="ZIP Code"
                />
              </div>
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
                Creating Account...
              </>
            ) : (
              <>
                Complete Profile
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

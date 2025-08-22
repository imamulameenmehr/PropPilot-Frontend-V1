'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  ArrowRight,
  Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import OrganizationForm from '@/components/OrganizationForm';
import OnboardingChevron, { StepStatus } from '@/components/OnboardingChevron';

interface EINExtractedData {
  ein: string;
  businessName: string;
  businessType: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

type Statuses = { profile: StepStatus; organization: StepStatus; plan: StepStatus };

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState<'upload' | 'form'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [extractedData, setExtractedData] = useState<EINExtractedData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [statuses, setStatuses] = useState<Statuses | null>(null);
  const defaultStatuses: Statuses = { profile: 'COMPLETED', organization: 'IN_PROGRESS', plan: 'NOT_STARTED' };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const continueEmail = urlParams.get('continue');
    
    if (!user && !continueEmail) {
      router.push('/login');
      return;
    }
    if (user) {
      void fetchStatuses();
      checkOnboardingStatus();
    }
  }, [user, router]);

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
      const next: Statuses = {
        profile: 'COMPLETED',
        organization: (data.organizationStatus as StepStatus) || 'IN_PROGRESS',
        plan: (data.planSelected ? 'COMPLETED' : 'NOT_STARTED') as StepStatus,
      };
      setStatuses(next);
    } catch (e) {
      console.error('Failed to fetch onboarding statuses', e);
    }
  };

  const checkOnboardingStatus = async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) return;
      const response = await fetch('/api/auth/check-onboarding-status', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.organizationStatus === 'COMPLETED' && !data.planSelected) {
          router.push('/plans');
          return;
        }
        if (data.organizationStatus === 'COMPLETED' && data.planSelected) {
          router.push('/dashboard');
          return;
        }
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
    }
  };

  const handleStepClick = (step: 'profile' | 'organization' | 'plan') => {
    if (step === 'profile') router.push('/sign-up/complete');
    if (step === 'organization') router.push('/onboarding');
    if (step === 'plan') router.push('/plans');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        setError('Please select an image file (JPG, PNG) or PDF');
        return;
      }
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Upload EIN document using the general upload endpoint
      const formData = new FormData();
      formData.append('document', selectedFile);
      formData.append('documentType', 'EIN_CERTIFICATE');

      // Get access token for authentication
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        throw new Error('Authentication required. Please log in again.');
      }

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload document');
      }

      const result = await response.json();
      const documentId = result.documentId;

      // Analyze document with AI
      const analysisResponse = await fetch('/api/organizations/ai/analyze-organization-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentId: documentId,
          documentType: 'EIN_CERTIFICATE'
        })
      });

      if (!analysisResponse.ok) {
        throw new Error('Failed to analyze document');
      }

      const analysis = await analysisResponse.json();
      
      console.log('AI Analysis Response:', analysis);
      console.log('Response structure:', {
        success: analysis.success,
        hasData: !!analysis.data,
        hasNestedData: !!analysis.data?.data,
        extractedDataPath: analysis.data?.data?.extractedData || analysis.data?.extractedData
      });
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (analysis.success) {
        // Handle nested data structure from backend
        let extracted = analysis.data?.data?.extractedData || analysis.data?.extractedData || {};
        
        // Ensure we have valid extracted data
        if (!extracted || typeof extracted !== 'object') {
          console.warn('No valid extracted data found, using fallback');
          extracted = {};
        }
        
        const finalData = {
          ein: extracted.ein || '',
          businessName: extracted.businessName || '',
          businessType: extracted.businessType || '',
          address: extracted.address || '',
          city: extracted.city || '',
          state: extracted.state || '',
          zipCode: extracted.zipCode || '',
          country: extracted.country || 'US'
        };
        
        // Log the actual extracted data for debugging
        console.log('Raw extracted data from AI:', extracted);
        console.log('Final processed data:', finalData);
        
        console.log('Final extracted data:', finalData);
        setExtractedData(finalData);

        // Store extracted data for the form
        localStorage.setItem('organizationExtractedData', JSON.stringify(extracted));
        localStorage.setItem('organizationDocumentId', documentId);

        toast({
          title: "Document uploaded successfully!",
          description: "AI analysis completed. Review the extracted information below.",
        });

        // Move to form step
        setCurrentStep('form');
      } else {
        console.error('Analysis failed:', analysis);
        throw new Error(analysis.message || 'Failed to extract data from document');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
      toast({
        title: "Upload failed",
        description: err.message || 'An unexpected error occurred. Please try again.',
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRetry = () => {
    setSelectedFile(null);
    setError(null);
    setUploadProgress(0);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      setError(null);
    }
  };

  // If we're on the form step, show the organization form
  if (currentStep === 'form' && extractedData) {
    return (
      <>
        <OnboardingChevron statuses={statuses ?? defaultStatuses} className="mb-6" onStepClick={handleStepClick} />
        <OrganizationForm extractedData={extractedData} />
      </>
    );
  }

  // Show upload step
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <OnboardingChevron statuses={statuses ?? defaultStatuses} className="mb-6" onStepClick={handleStepClick} />
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Building2 className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">
              Organization Verification
            </h1>
          </div>
          <p className="text-gray-600">
            Upload your EIN certificate or business license to help us verify your organization and pre-fill your information
          </p>
        </div>

        {/* Upload Area */}
        <div className="mb-8">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              selectedFile 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-300 hover:border-blue-400'
            }`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            {selectedFile ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center">
                  <CheckCircle className="h-12 w-12 text-green-500" />
                </div>
                <div>
                  <p className="text-lg font-medium text-gray-900">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={handleRetry}
                  className="mt-2"
                >
                  Choose Different File
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-900">
                    Drop your EIN certificate here
                  </p>
                  <p className="text-sm text-gray-500">
                    or click to browse
                  </p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="ein-document"
                />
                 <label
                   htmlFor="ein-document"
                   className="cursor-pointer bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-all duration-200 inline-block font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 border-2 border-blue-700"
                 >
                   Choose File
                 </label>
              </div>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Uploading...</span>
              <span className="text-sm text-gray-500">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

         {/* Upload Button */}
         <div className="flex justify-center">
           <Button
             onClick={handleUpload}
             disabled={!selectedFile || isUploading}
             size="lg"
             className={`px-8 py-4 text-lg font-semibold transition-all duration-200 ${
               !selectedFile 
                 ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' 
                 : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
             }`}
           >
             {isUploading ? (
               <>
                 <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                 Uploading & Analyzing...
               </>
             ) : !selectedFile ? (
               <>
                 <FileText className="h-5 w-5 mr-2" />
                 Select a file first
               </>
             ) : (
               <>
                 <FileText className="h-5 w-5 mr-2" />
                 Upload & Analyze
               </>
             )}
           </Button>
         </div>

        {/* Info */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Supported formats: PDF, JPG, PNG</p>
          <p>Maximum file size: 10MB</p>
        </div>
      </div>
    </div>
  );
}
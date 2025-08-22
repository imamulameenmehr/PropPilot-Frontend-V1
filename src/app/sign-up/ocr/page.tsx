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
  SkipForward
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import OCRResultsDisplay from '@/components/OCRResultsDisplay';
import { OCRResponse } from '@/types';

export default function OCRDocumentPage() {
  const router = useRouter();
  const { uploadDocument } = useAuthStore();
  const { toast } = useToast();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<OCRResponse | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Get token from localStorage
    const signupToken = localStorage.getItem('signupToken');
    if (!signupToken) {
      router.push('/sign-up');
      return;
    }
    setToken(signupToken);
  }, [router]);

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
    if (!selectedFile || !token) return;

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

      const result = await uploadDocument(
        selectedFile, 
        token
      );

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success) {
        setSuccess(true);
        setExtractedData(result.extractedData || null);
        
        // Store the documentId for the next step
        if (result.documentId) {
          localStorage.setItem('signupDocumentId', result.documentId);
        }
        
        // Store extracted data for invitation flow
        if (result.extractedData) {
          localStorage.setItem('signupExtractedData', JSON.stringify(result.extractedData));
        }
        
        toast({
          title: "Document uploaded successfully!",
          description: "AI analysis completed. Review the extracted information below.",
        });
      } else {
        setError(result.message || 'Failed to upload document. Please try again.');
        toast({
          title: "Upload failed",
          description: result.message || 'Failed to upload document. Please try again.',
          variant: "destructive",
        });
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      toast({
        title: "Upload failed",
        description: 'An unexpected error occurred. Please try again.',
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleContinue = () => {
    // Check if we should return to invitation complete page
    const returnTo = new URLSearchParams(window.location.search).get('returnTo');
    const token = new URLSearchParams(window.location.search).get('token');
    
    if (returnTo === 'invitation-complete' && token) {
      router.push(`/sign-up/invitation-complete?token=${encodeURIComponent(token)}`);
    } else {
      router.push('/sign-up/complete');
    }
  };

  const handleRetry = () => {
    setSuccess(false);
    setExtractedData(null);
    setSelectedFile(null);
    setError(null);
    setUploadProgress(0);
  };

  const handleSkip = () => {
    // Check if we should return to invitation complete page
    const returnTo = new URLSearchParams(window.location.search).get('returnTo');
    const token = new URLSearchParams(window.location.search).get('token');
    
    if (returnTo === 'invitation-complete' && token) {
      router.push(`/sign-up/invitation-complete?token=${encodeURIComponent(token)}`);
    } else {
      router.push('/sign-up/complete');
    }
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

  if (success && extractedData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Document Analysis Complete
            </h1>
            <p className="text-gray-600">
              Review the information extracted from your document
            </p>
          </div>
          
          <OCRResultsDisplay 
            extractedData={extractedData}
            onContinue={handleContinue}
            onRetry={handleRetry}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Document Verification
          </h1>
          <p className="text-gray-600">
            Upload your ID document to help us verify your identity and pre-fill your account information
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
                <FileText className="w-16 h-16 text-blue-500 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-900">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setSelectedFile(null)}
                  className="mt-2 px-6 py-3 text-base font-semibold border-2 hover:bg-gray-50 min-w-[140px]"
                >
                  Change File
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="w-16 h-16 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-900">
                    Drop your document here
                  </p>
                  <p className="text-sm text-gray-500">
                    or click to browse files
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload">
                  <Button asChild className="px-8 py-3 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg min-w-[160px]">
                    <span>Select Document</span>
                  </Button>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* File Type Info */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-medium text-blue-900 mb-2">Supported Formats</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Driver's License or State ID</li>
            <li>• Passport</li>
            <li>• Other government-issued identification</li>
            <li>• File types: JPG, PNG, PDF</li>
            <li>• Maximum size: 10MB</li>
          </ul>
        </div>

        {/* Upload Progress */}
        {isUploading && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Processing document...
              </span>
              <span className="text-sm text-gray-500">
                {uploadProgress}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-600">{error}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={isUploading}
            className="flex items-center gap-2 px-6 py-3 text-base font-semibold border-2 hover:bg-gray-50 min-w-[140px]"
          >
            <SkipForward className="w-4 h-4" />
            Skip for Now
          </Button>
          
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="flex items-center gap-2 min-w-[180px] px-8 py-3 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Upload & Process
              </>
            )}
          </Button>
        </div>

        {/* AI Enhancement Info */}
        <div className="mt-8 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-lg font-bold">AI</span>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">AI-Powered Document Analysis</h3>
              <p className="text-sm text-gray-600">
                Our advanced OCR system uses Google Vision API and Gemini AI to extract information with high accuracy
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

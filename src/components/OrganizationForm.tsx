'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { 
  Building2, 
  MapPin, 
  FileText, 
  ArrowRight, 
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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

interface OrganizationFormProps {
  extractedData: EINExtractedData;
}

export default function OrganizationForm({ extractedData }: OrganizationFormProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    ein: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
    businessType: '',
    industry: '',
    employeeCount: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pre-fill form with extracted data
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      name: extractedData.businessName || '',
      ein: extractedData.ein || '',
      address: extractedData.address || '',
      city: extractedData.city || '',
      state: extractedData.state || '',
      zipCode: extractedData.zipCode || '',
      country: extractedData.country || 'US',
      businessType: extractedData.businessType || ''
    }));
  }, [extractedData]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Organization name is required';
    }

    if (!formData.ein.trim()) {
      newErrors.ein = 'EIN is required';
    } else {
      // Clean the EIN input - remove all non-alphanumeric characters
      const cleanEIN = formData.ein.replace(/[^A-Za-z0-9]/g, '');
      
      // Check if it's a valid EIN format (2 characters + 7 characters)
      if (cleanEIN.length !== 9) {
        newErrors.ein = 'EIN must be exactly 9 characters (e.g., XX-XXXXXXX)';
      } else if (!/^[A-Za-z0-9]{2}[A-Za-z0-9]{7}$/.test(cleanEIN)) {
        newErrors.ein = 'EIN must be in format XX-XXXXXXX (2 chars + 7 chars)';
      }
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Get stored document ID
      const documentId = localStorage.getItem('organizationDocumentId');
      
      // Create organization using the API
      const organizationData = {
        name: formData.name,
        ein: formData.ein,
        address: formData.address,
        einDocumentId: documentId || undefined,
      };

      // Debug logging
      const accessToken = localStorage.getItem('accessToken');
      console.log('🔍 Frontend - Organization data to send:', organizationData);
      console.log('🔍 Frontend - Access token present:', !!accessToken);
      console.log('🔍 Frontend - Token preview:', accessToken ? `${accessToken.substring(0, 20)}...` : 'None');

      const response = await fetch('/api/organizations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(organizationData),
      });

      if (response.ok) {
        const result = await response.json();
        
        toast({
          title: "Organization Created",
          description: "Your organization has been created successfully!",
        });

        // Clear stored data
        localStorage.removeItem('organizationExtractedData');
        localStorage.removeItem('organizationDocumentId');

        // Redirect to plan selection (next step in onboarding)
        setTimeout(() => {
          router.push('/plans');
        }, 2000);
      } else {
        const errorData = await response.json();
        console.error('❌ Backend validation error:', errorData);
        
        // Show detailed validation errors if available
        if (errorData.details && errorData.details.length > 0) {
          const validationErrors = errorData.details.map((detail: any) => detail.message).join(', ');
          throw new Error(`Validation failed: ${validationErrors}`);
        } else if (errorData.message) {
          throw new Error(errorData.message);
        } else {
          throw new Error('Failed to create organization');
        }
      }
    } catch (error) {
      console.error('Failed to create organization:', error);
      toast({
        title: "Creation Failed",
        description: error instanceof Error ? error.message : "Failed to create organization. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Building2 className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">
              Complete Organization Details
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Review and complete your organization information. Data extracted from your document has been pre-filled below.
          </p>
        </div>

        {/* Extracted Data Summary */}
        <Card className="mb-8 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-xl">
          <CardHeader className="pb-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center text-white text-2xl font-bold">
              <CheckCircle className="h-8 w-8 mr-4 text-green-300" />
              AI Document Analysis Results
            </CardTitle>
            <p className="text-blue-100 text-base mt-2 font-medium">
              Intelligent data extraction from your uploaded document
            </p>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <span className="font-bold text-gray-900 text-sm uppercase tracking-wider block mb-2">Business Name</span>
                <span className={`font-semibold text-lg ${extractedData.businessName ? 'text-green-700' : 'text-amber-600'}`}>
                  {extractedData.businessName || 'Not extracted'}
                </span>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <span className="font-bold text-gray-900 text-sm uppercase tracking-wider block mb-2">EIN</span>
                <span className={`font-semibold text-lg ${extractedData.ein ? 'text-green-700' : 'text-amber-600'}`}>
                  {extractedData.ein || 'Not extracted'}
                </span>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <span className="font-bold text-gray-900 text-sm uppercase tracking-wider block mb-2">Business Type</span>
                <span className={`font-semibold text-lg ${extractedData.businessType ? 'text-green-700' : 'text-amber-600'}`}>
                  {extractedData.businessType || 'Not extracted'}
                </span>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <span className="font-bold text-gray-900 text-sm uppercase tracking-wider block mb-2">Address</span>
                <span className={`font-semibold text-lg ${extractedData.address ? 'text-green-700' : 'text-amber-600'}`}>
                  {extractedData.address || 'Not extracted'}
                </span>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <span className="font-bold text-gray-900 text-sm uppercase tracking-wider block mb-2">City</span>
                <span className={`font-semibold text-lg ${extractedData.city ? 'text-green-700' : 'text-amber-600'}`}>
                  {extractedData.city || 'Not extracted'}
                </span>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                <span className="font-bold text-gray-900 text-sm uppercase tracking-wider block mb-2">State</span>
                <span className={`font-semibold text-lg ${extractedData.state ? 'text-green-700' : 'text-amber-600'}`}>
                  {extractedData.state || 'Not extracted'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Organization Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Organization Information */}
          <Card className="border-blue-200 bg-blue-50/50">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center text-2xl font-bold text-blue-900">
                <Building2 className="h-6 w-6 mr-3 text-blue-600" />
                Organization Information
              </CardTitle>
              <p className="text-blue-700 text-base mt-1">
                Complete the remaining details for your organization
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="name" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                  Organization Name *
                </Label>
                                 <Input
                   id="name"
                   value={formData.name}
                   onChange={(e) => handleInputChange('name', e.target.value)}
                   placeholder="Enter your organization name"
                   className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500 ${errors.name ? 'border-red-500' : ''}`}
                 />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ein" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                    EIN (Employer Identification Number) *
                  </Label>
                                     <Input
                     id="ein"
                     value={formData.ein}
                     onChange={(e) => handleInputChange('ein', e.target.value)}
                     placeholder="XX-XXXXXXX (e.g., 12-3456789)"
                     className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500 ${errors.ein ? 'border-red-500' : ''}`}
                   />
                  {errors.ein && (
                    <p className="mt-1 text-sm text-red-600">{errors.ein}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="businessType" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                    Business Type
                  </Label>
                                     <Input
                     id="businessType"
                     value={formData.businessType}
                     onChange={(e) => handleInputChange('businessType', e.target.value)}
                     placeholder="LLC, Corp, etc."
                     className="mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500"
                   />
                </div>
              </div>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                   <Label htmlFor="industry" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                     Industry (Optional)
                   </Label>
                   <Input
                     id="industry"
                     value={formData.industry}
                     onChange={(e) => handleInputChange('industry', e.target.value)}
                     placeholder="Technology, Healthcare, etc."
                     className="mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500"
                   />
                   <p className="mt-1 text-xs text-gray-500">Not extracted from document - fill manually if needed</p>
                 </div>
                 
                 <div>
                   <Label htmlFor="employeeCount" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                     Number of Employees (Optional)
                   </Label>
                   <Input
                     id="employeeCount"
                     type="number"
                     value={formData.employeeCount}
                     onChange={(e) => handleInputChange('employeeCount', e.target.value)}
                     placeholder="1-10, 11-50, etc."
                     className="mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500"
                   />
                   <p className="mt-1 text-xs text-gray-500">Not extracted from document - fill manually if needed</p>
                 </div>
               </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card className="border-blue-200 bg-blue-50/50">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center text-2xl font-bold text-blue-900">
                <MapPin className="h-6 w-6 mr-3 text-blue-600" />
                Business Address
              </CardTitle>
              <p className="text-blue-700 text-base mt-1">
                Complete your business address information
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="address" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                  Street Address *
                </Label>
                                 <Input
                   id="address"
                   value={formData.address}
                   onChange={(e) => handleInputChange('address', e.target.value)}
                   placeholder="Enter your business address"
                   className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500 ${errors.address ? 'border-red-500' : ''}`}
                 />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                    City *
                  </Label>
                                     <Input
                     id="city"
                     value={formData.city}
                     onChange={(e) => handleInputChange('city', e.target.value)}
                     placeholder="City"
                     className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500 ${errors.city ? 'border-red-500' : ''}`}
                   />
                  {errors.city && (
                    <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="state" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                    State *
                  </Label>
                                     <Input
                     id="state"
                     value={formData.state}
                     onChange={(e) => handleInputChange('state', e.target.value)}
                     placeholder="State"
                     className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500 ${errors.state ? 'border-red-500' : ''}`}
                   />
                  {errors.state && (
                    <p className="mt-1 text-sm text-red-600">{errors.state}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="zipCode" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                    ZIP Code *
                  </Label>
                                     <Input
                     id="zipCode"
                     value={formData.zipCode}
                     onChange={(e) => handleInputChange('zipCode', e.target.value)}
                     placeholder="ZIP Code"
                     className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-blue-500 focus:ring-blue-500 placeholder-gray-500 ${errors.zipCode ? 'border-red-500' : ''}`}
                   />
                  {errors.zipCode && (
                    <p className="mt-1 text-sm text-red-600">{errors.zipCode}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="country" className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                  Country
                </Label>
                                 <select
                   id="country"
                   value={formData.country}
                   onChange={(e) => handleInputChange('country', e.target.value)}
                   className="mt-2 w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                 >
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="AU">Australia</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="JP">Japan</option>
                  <option value="IN">India</option>
                  <option value="BR">Brazil</option>
                  <option value="MX">Mexico</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center pt-6">
            <Button
              type="submit"
              disabled={isSubmitting}
              size="lg"
              className="px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                  Creating Organization...
                </>
              ) : (
                <>
                  <Building2 className="h-5 w-5 mr-3" />
                  Create Organization
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

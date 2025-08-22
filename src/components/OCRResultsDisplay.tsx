'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  User, 
  MapPin, 
  Calendar, 
  CreditCard, 
  Building, 
  Receipt,
  CheckCircle,
  AlertCircle,
  Clock,
  Zap
} from 'lucide-react';
import { OCRResponse } from '@/types';

interface OCRResultsDisplayProps {
  extractedData: OCRResponse;
  onContinue?: () => void;
  onRetry?: () => void;
}

export default function OCRResultsDisplay({ extractedData, onContinue, onRetry }: OCRResultsDisplayProps) {
  const [showRawText, setShowRawText] = useState(false);

  const getDocumentTypeIcon = (documentType?: string) => {
    if (!documentType) return <FileText className="h-5 w-5" />;
    
    switch (documentType.toUpperCase()) {
      case 'DRIVERS_LICENSE':
      case 'NON_DRIVERS_ID':
        return <CreditCard className="h-5 w-5" />;
      case 'EIN_CERTIFICATE':
        return <Building className="h-5 w-5" />;
      case 'LEASE':
        return <FileText className="h-5 w-5" />;
      case 'RECEIPT':
        return <Receipt className="h-5 w-5" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };

  const getDocumentTypeColor = (documentType?: string) => {
    if (!documentType) return 'bg-gray-100 text-gray-800';
    
    switch (documentType.toUpperCase()) {
      case 'DRIVERS_LICENSE':
      case 'NON_DRIVERS_ID':
        return 'bg-blue-100 text-blue-800';
      case 'EIN_CERTIFICATE':
        return 'bg-green-100 text-green-800';
      case 'LEASE':
        return 'bg-purple-100 text-purple-800';
      case 'RECEIPT':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatConfidence = (confidence?: number) => {
    if (!confidence) return 'N/A';
    const percentage = Math.round(confidence * 100);
    if (percentage >= 90) return `${percentage}% (Excellent)`;
    if (percentage >= 80) return `${percentage}% (Good)`;
    if (percentage >= 70) return `${percentage}% (Fair)`;
    return `${percentage}% (Low)`;
  };

  const getConfidenceColor = (confidence?: number) => {
    if (!confidence) return 'bg-gray-100 text-gray-800';
    if (confidence >= 0.9) return 'bg-green-100 text-green-800';
    if (confidence >= 0.8) return 'bg-blue-100 text-blue-800';
    if (confidence >= 0.7) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="space-y-6">
      {/* Header with AI Enhancement Status */}
      <Card className="border-2 border-gray-200 shadow-lg">
        <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getDocumentTypeIcon(extractedData.documentType)}
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Document Analysis Complete
                </CardTitle>
                <p className="text-base text-gray-700 font-medium">
                  AI-powered information extraction successful
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {extractedData._aiEnhanced && (
                <Badge className="bg-green-100 text-green-800 border-green-300 px-3 py-1 text-sm font-semibold">
                  <Zap className="h-4 w-4 mr-1" />
                  AI Enhanced
                </Badge>
              )}
              <Badge className={`${getDocumentTypeColor(extractedData.documentType)} px-3 py-1 text-sm font-semibold border`}>
                {extractedData.documentType || 'Unknown Type'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {extractedData.confidence && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-semibold text-gray-800">Confidence:</span>
                <Badge className={`${getConfidenceColor(extractedData.confidence)} px-2 py-1 text-xs font-bold`}>
                  {formatConfidence(extractedData.confidence)}
                </Badge>
              </div>
            )}
            {extractedData._processingTime && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Clock className="h-5 w-5 text-blue-600" />
                <span className="font-semibold text-gray-800">Processing:</span>
                <span className="text-gray-900 font-medium">{extractedData._processingTime}ms</span>
              </div>
            )}
            {extractedData._correlationId && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <FileText className="h-5 w-5 text-purple-600" />
                <span className="font-semibold text-gray-800">ID:</span>
                <span className="font-mono text-xs text-gray-900 bg-gray-100 px-2 py-1 rounded">
                  {extractedData._correlationId.slice(0, 8)}...
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      {(extractedData.firstName || extractedData.lastName || extractedData.fullName || extractedData.dateOfBirth || extractedData.gender) && (
        <Card className="border-2 border-gray-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <User className="h-6 w-6 text-blue-600" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {extractedData.firstName && (
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-semibold text-blue-900">First Name</span>
                  <span className="text-blue-900 font-medium text-lg">{extractedData.firstName}</span>
                </div>
              )}
              {extractedData.lastName && (
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-semibold text-blue-900">Last Name</span>
                  <span className="text-blue-900 font-medium text-lg">{extractedData.lastName}</span>
                </div>
              )}
              {extractedData.fullName && (
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200 md:col-span-2">
                  <span className="font-semibold text-blue-900">Full Name</span>
                  <span className="text-blue-900 font-medium text-lg">{extractedData.fullName}</span>
                </div>
              )}
              {extractedData.dateOfBirth && (
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-semibold text-blue-900">Date of Birth</span>
                  <span className="text-blue-900 font-medium text-lg">{extractedData.dateOfBirth}</span>
                </div>
              )}
              {extractedData.gender && (
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-semibold text-blue-900">Gender</span>
                  <span className="text-blue-900 font-medium text-lg">{extractedData.gender}</span>
                </div>
              )}
              {extractedData.height && (
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-semibold text-blue-900">Height</span>
                  <span className="text-blue-900 font-medium text-lg">{extractedData.height}</span>
                </div>
              )}
              {extractedData.eyeColor && (
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-semibold text-blue-900">Eye Color</span>
                  <span className="text-blue-900 font-medium text-lg">{extractedData.eyeColor}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ID/License Information */}
      {(extractedData.licenseNumber || extractedData.issueDate || extractedData.expiryDate) && (
        <Card className="border-2 border-gray-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <CreditCard className="h-6 w-6 text-green-600" />
              ID/License Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {extractedData.licenseNumber && (
                <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-semibold text-green-900">License/ID Number</span>
                  <span className="font-mono text-green-900 font-bold text-lg">{extractedData.licenseNumber}</span>
                </div>
              )}
              {extractedData.issueDate && (
                <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-semibold text-green-900">Issue Date</span>
                  <span className="text-green-900 font-medium text-lg">{extractedData.issueDate}</span>
                </div>
              )}
              {extractedData.expiryDate && (
                <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-semibold text-green-900">Expiry Date</span>
                  <span className="text-green-900 font-medium text-lg">{extractedData.expiryDate}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Address Information */}
      {(extractedData.address || extractedData.city || extractedData.state || extractedData.zipCode) && (
        <Card className="border-2 border-gray-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-violet-50">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <MapPin className="h-6 w-6 text-purple-600" />
              Address Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-3">
              {extractedData.address && (
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <span className="font-semibold text-purple-900 block mb-2">Full Address</span>
                  <span className="text-purple-900 font-medium text-lg">{extractedData.address}</span>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {extractedData.city && (
                  <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <span className="font-semibold text-purple-900">City</span>
                    <span className="text-purple-900 font-medium text-lg">{extractedData.city}</span>
                  </div>
                )}
                {extractedData.state && (
                  <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <span className="font-semibold text-purple-900">State</span>
                    <span className="text-purple-900 font-medium text-lg">{extractedData.state}</span>
                  </div>
                )}
                {extractedData.zipCode && (
                  <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <span className="font-semibold text-purple-900">ZIP Code</span>
                    <span className="text-purple-900 font-medium text-lg">{extractedData.zipCode}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Business Information (EIN Documents) */}
      {(extractedData.ein || extractedData.organizationName || extractedData.legalName || extractedData.businessType) && (
        <Card className="border-2 border-gray-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <Building className="h-6 w-6 text-orange-600" />
              Business Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {extractedData.ein && (
                <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <span className="font-semibold text-orange-900">EIN</span>
                  <span className="font-mono text-orange-900 font-bold text-lg">{extractedData.ein}</span>
                </div>
              )}
              {extractedData.organizationName && (
                <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg border border-orange-200 md:col-span-2">
                  <span className="font-semibold text-orange-900">Organization Name</span>
                  <span className="text-orange-900 font-medium text-lg">{extractedData.organizationName}</span>
                </div>
              )}
              {extractedData.legalName && (
                <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg border border-orange-200 md:col-span-2">
                  <span className="font-semibold text-orange-900">Legal Name</span>
                  <span className="text-orange-900 font-medium text-lg">{extractedData.legalName}</span>
                </div>
              )}
              {extractedData.businessType && (
                <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <span className="font-semibold text-orange-900">Business Type</span>
                  <span className="text-orange-900 font-medium text-lg">{extractedData.businessType}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lease Information */}
      {(extractedData.tenantName || extractedData.landlordName || extractedData.propertyAddress || extractedData.rentAmount) && (
        <Card className="border-2 border-gray-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <FileText className="h-6 w-6 text-indigo-600" />
              Lease Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {extractedData.tenantName && (
                <div className="flex justify-between items-center p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <span className="font-semibold text-indigo-900">Tenant Name</span>
                  <span className="text-indigo-900 font-medium text-lg">{extractedData.tenantName}</span>
                </div>
              )}
              {extractedData.landlordName && (
                <div className="flex justify-between items-center p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <span className="font-semibold text-indigo-900">Landlord Name</span>
                  <span className="text-indigo-900 font-medium text-lg">{extractedData.landlordName}</span>
                </div>
              )}
              {extractedData.propertyAddress && (
                <div className="flex justify-between items-center p-4 bg-indigo-50 rounded-lg border border-indigo-200 md:col-span-2">
                  <span className="font-semibold text-indigo-900">Property Address</span>
                  <span className="text-indigo-900 font-medium text-lg">{extractedData.propertyAddress}</span>
                </div>
              )}
              {extractedData.rentAmount && (
                <div className="flex justify-between items-center p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <span className="font-semibold text-indigo-900">Rent Amount</span>
                  <span className="text-indigo-900 font-medium text-lg">{extractedData.rentAmount}</span>
                </div>
              )}
              {extractedData.securityDeposit && (
                <div className="flex justify-between items-center p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <span className="font-semibold text-indigo-900">Security Deposit</span>
                  <span className="text-indigo-900 font-medium text-lg">{extractedData.securityDeposit}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Receipt Information */}
      {(extractedData.vendorName || extractedData.amount || extractedData.date || extractedData.items) && (
        <Card className="border-2 border-gray-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-red-50 to-pink-50">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <Receipt className="h-6 w-6 text-red-600" />
              Receipt Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {extractedData.vendorName && (
                <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-semibold text-red-900">Vendor Name</span>
                  <span className="text-red-900 font-medium text-lg">{extractedData.vendorName}</span>
                </div>
              )}
              {extractedData.amount && (
                <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-semibold text-red-900">Amount</span>
                  <span className="text-red-900 font-medium text-lg">{extractedData.amount}</span>
                </div>
              )}
              {extractedData.date && (
                <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-semibold text-red-900">Date</span>
                  <span className="text-red-900 font-medium text-lg">{extractedData.date}</span>
                </div>
              )}
              {extractedData.items && (
                <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-200 md:col-span-2">
                  <span className="font-semibold text-red-900">Items</span>
                  <span className="text-red-900 font-medium text-lg">{extractedData.items}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Raw Text Display */}
      {extractedData.fullText && (
        <Card className="border-2 border-gray-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50">
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900">
              <FileText className="h-6 w-6 text-gray-600" />
              Raw Extracted Text
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={() => setShowRawText(!showRawText)}
                className="w-full py-3 text-base font-semibold border-2 hover:bg-gray-50"
              >
                {showRawText ? 'Hide Raw Text' : 'Show Raw Text'}
              </Button>
              {showRawText && (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono leading-relaxed">
                    {extractedData.fullText}
                  </pre>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center pt-4">
        {onRetry && (
          <Button 
            variant="outline" 
            onClick={onRetry}
            className="px-8 py-3 text-base font-semibold border-2 hover:bg-gray-50 min-w-[140px]"
          >
            <AlertCircle className="h-5 w-5 mr-2" />
            Try Again
          </Button>
        )}
        {onContinue && (
          <Button 
            onClick={onContinue} 
            className="px-8 py-3 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white min-w-[160px] shadow-lg"
          >
            <CheckCircle className="h-5 w-5 mr-2" />
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}

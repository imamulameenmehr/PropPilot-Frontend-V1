'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { AdvancedImageGallery } from '@/components/properties/AdvancedImageGallery';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { cn } from '@/lib/utils';
import { 
  ArrowLeft,
  Home,
  MapPin,
  DollarSign,
  Bed,
  Bath,
  Square,
  Calendar,
  FileText,
  Globe,
  EyeOff,
  TrendingUp,
  Loader2,
  Save,
  Upload,
  Image as ImageIcon,
  Link,
  X,
  Plus
} from 'lucide-react';

interface PropertyFormData {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country?: string;
  propertyType: string;
  description: string;
  bedrooms: number | '';
  bathrooms: number | '';
  squareFootage: number | '';
  yearBuilt: number | '';
  rentAmount: number | '';
  rentPeriod?: string;
  status?: string;
  visibility: 'PUBLIC' | 'PRIVATE';
  amenities?: string;
  images: string[];
  imageUrls: string;
}

interface AddressSuggestion {
  description: string;
  place_id: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.id as string;
  
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProperty, setIsLoadingProperty] = useState(true);
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    rent: number;
    confidence: number;
  } | null>(null);
  const [isGeneratingAiSuggestion, setIsGeneratingAiSuggestion] = useState(false);

  const [formData, setFormData] = useState<PropertyFormData>({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    propertyType: 'Single Family',
    description: '',
    bedrooms: '',
    bathrooms: '',
    squareFootage: '',
    yearBuilt: '',
    rentAmount: '',
    visibility: 'PRIVATE',
    images: [],
    imageUrls: ''
  });

  const propertyTypes = [
    'Single Family',
    'Apartment',
    'Duplex',
    'Townhouse',
    'Condo',
    'Multi-Family',
    'Commercial'
  ];

  useEffect(() => {
    if (propertyId) {
      fetchProperty();
    }
  }, [propertyId]);

  const fetchProperty = async () => {
    try {
      const response = await fetchWithAuth(`/api/properties/${propertyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        const property = data.property;
        
        setFormData({
          name: property.name || '',
          address: property.address || '',
          city: property.city || '',
          state: property.state || '',
          zipCode: property.zipCode || '',
          country: property.country || 'USA',
          propertyType: property.propertyType || 'Single Family',
          description: property.description || '',
          bedrooms: property.bedrooms || '',
          bathrooms: property.bathrooms || '',
          squareFootage: property.squareFootage || '',
          yearBuilt: property.yearBuilt || '',
          rentAmount: property.rentAmount || '',
          rentPeriod: property.rentPeriod || 'MONTHLY',
          status: property.status || 'ACTIVE',
          visibility: property.visibility || 'PRIVATE',
          amenities: property.amenities ? property.amenities.join(', ') : '',
          images: property.images || [],
          imageUrls: ''
        });
      }
    } catch (error) {
      console.error('Error fetching property:', error);
    } finally {
      setIsLoadingProperty(false);
    }
  };

  const handleInputChange = (field: keyof PropertyFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-generate AI rent suggestion when address fields change
    if (['address', 'city', 'state', 'propertyType', 'bedrooms', 'bathrooms'].includes(field)) {
      if (formData.address && formData.city && formData.state) {
        generateAIRentSuggestion();
      }
    }
  };

  const handleAddressInput = async (value: string) => {
    setFormData(prev => ({ ...prev, address: value }));
    
    if (value.length > 3) {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) return;

        const response = await fetch(`/api/addresses/suggest?input=${encodeURIComponent(value)}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setAddressSuggestions(data.predictions || []);
          setShowAddressSuggestions(true);
        }
      } catch (error) {
        console.error('Error fetching address suggestions:', error);
      }
    } else {
      setAddressSuggestions([]);
      setShowAddressSuggestions(false);
    }
  };

  const selectAddress = (suggestion: AddressSuggestion) => {
    const addressParts = suggestion.description.split(', ');
    setFormData(prev => ({
      ...prev,
      address: addressParts[0] || suggestion.description,
      city: addressParts[1] || '',
      state: addressParts[2]?.split(' ')[0] || '',
      zipCode: addressParts[2]?.split(' ')[1] || ''
    }));
    setShowAddressSuggestions(false);
    setAddressSuggestions([]);
    
    // Generate AI rent suggestion for the new address
    setTimeout(() => generateAIRentSuggestion(), 500);
  };

  const generateAIRentSuggestion = async () => {
    if (!formData.address || !formData.city || !formData.state) return;
    
    setIsGeneratingAiSuggestion(true);
    try {
      const response = await fetchWithAuth('/api/ai/rent-suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: formData.address,
          city: formData.city,
          state: formData.state,
          propertyType: formData.propertyType,
          bedrooms: formData.bedrooms || undefined,
          bathrooms: formData.bathrooms || undefined,
          squareFootage: formData.squareFootage || undefined
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAiSuggestion({
          rent: data.suggestedRent?.optimal || data.suggestedRent,
          confidence: data.confidence || 0.8
        });
      }
    } catch (error) {
      console.error('Error generating AI rent suggestion:', error);
    } finally {
      setIsGeneratingAiSuggestion(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetchWithAuth(`/api/properties/${propertyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          propertyType: formData.propertyType,
          description: formData.description,
          bedrooms: formData.bedrooms || undefined,
          bathrooms: formData.bathrooms || undefined,
          squareFootage: formData.squareFootage || undefined,
          yearBuilt: formData.yearBuilt || undefined,
          rentAmount: formData.rentAmount || undefined,
          visibility: formData.visibility,
          // Now we can include the new fields since DB is migrated
          images: formData.images || [],
          amenities: formData.amenities ? formData.amenities.split(',').map(a => a.trim()).filter(a => a) : [],
          country: formData.country || 'USA',
          rentPeriod: formData.rentPeriod || 'MONTHLY',
          status: formData.status || 'ACTIVE'
        }),
      });

      if (response.ok) {
        router.push(`/properties/${propertyId}`);
      } else {
        console.error('Failed to update property');
      }
    } catch (error) {
      console.error('Error updating property:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingProperty) {
    return (
      <DashboardLayout title="Edit Property" currentPath={`/properties/${propertyId}/edit`}>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Edit Property" currentPath={`/properties/${propertyId}/edit`}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Edit Property</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Update property information and settings
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <Home className="w-5 h-5" />
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Property Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Sunset Apartments"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Property Type *
                </label>
                <select
                  required
                  value={formData.propertyType}
                  onChange={(e) => handleInputChange('propertyType', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {propertyTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe the property..."
              />
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Address Information
            </h2>
            
            <div className="relative">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Address *
              </label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => handleAddressInput(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Start typing address..."
              />
              
              {/* Address Suggestions Dropdown */}
              {showAddressSuggestions && addressSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-neutral-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                  {addressSuggestions.map((suggestion, index) => (
                    <button
                      key={suggestion.place_id}
                      type="button"
                      onClick={() => selectAddress(suggestion)}
                      className="w-full text-left px-3 py-2 hover:bg-neutral-50 border-b border-neutral-100 last:border-b-0"
                    >
                      <div className="font-medium">{suggestion.structured_formatting.main_text}</div>
                      <div className="text-sm text-neutral-500">{suggestion.structured_formatting.secondary_text}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="City"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="State"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  ZIP Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.zipCode}
                  onChange={(e) => handleInputChange('zipCode', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="ZIP Code"
                />
              </div>
            </div>
          </div>

          {/* Property Details */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Property Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.bedrooms}
                  onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formData.bathrooms}
                  onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Square Feet
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.squareFootage}
                  onChange={(e) => handleInputChange('squareFootage', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Year Built
                </label>
                <input
                  type="number"
                  min="1800"
                  max={new Date().getFullYear()}
                  value={formData.yearBuilt}
                  onChange={(e) => handleInputChange('yearBuilt', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="2024"
                />
              </div>
            </div>
          </div>

          {/* Rent & AI Suggestions */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Rent & AI Suggestions
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Monthly Rent
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.rentAmount}
                    onChange={(e) => handleInputChange('rentAmount', e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  AI Rent Suggestion
                </label>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  {isGeneratingAiSuggestion ? (
                    <div className="flex items-center gap-2 text-blue-700">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating AI suggestion...</span>
                    </div>
                  ) : aiSuggestion ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-blue-700 font-medium">
                        <TrendingUp className="w-4 h-4" />
                        <span>${aiSuggestion.rent.toLocaleString()}/month</span>
                      </div>
                      <div className="text-xs text-blue-600">
                        Confidence: {Math.round(aiSuggestion.confidence * 100)}%
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, rentAmount: aiSuggestion.rent }))}
                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                      >
                        Use this suggestion
                      </button>
                    </div>
                  ) : (
                    <div className="text-blue-600 text-sm">
                      Fill in address details to get AI rent suggestions
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Property Images */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Property Images
            </h2>
            
            <AdvancedImageGallery
              propertyId={propertyId}
              images={formData.images}
              onImagesUpdate={(newImages) => {
                setFormData(prev => ({
                  ...prev,
                  images: newImages
                }));
              }}
              maxImages={20}
              allowUpload={true}
              allowDelete={true}
            />
          </div>

          {/* Visibility Settings */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Visibility Settings
            </h2>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="visibility-private"
                  name="visibility"
                  value="PRIVATE"
                  checked={formData.visibility === 'PRIVATE'}
                  onChange={(e) => handleInputChange('visibility', e.target.value as 'PUBLIC' | 'PRIVATE')}
                  className="w-4 h-4 text-blue-600 border-neutral-300 focus:ring-blue-500"
                />
                <label htmlFor="visibility-private" className="flex items-center gap-2 text-sm text-neutral-700">
                  <EyeOff className="w-4 h-4" />
                  Private - Only visible to your organization
                </label>
              </div>
              
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="visibility-public"
                  name="visibility"
                  value="PUBLIC"
                  checked={formData.visibility === 'PUBLIC'}
                  onChange={(e) => handleInputChange('visibility', e.target.value as 'PUBLIC' | 'PRIVATE')}
                  className="w-4 h-4 text-blue-600 border-neutral-300 focus:ring-blue-500"
                />
                <label htmlFor="visibility-public" className="flex items-center gap-2 text-sm text-neutral-700">
                  <Globe className="w-4 h-4" />
                  Public - Visible to external users and search engines
                </label>
              </div>
            </div>
            
            {formData.visibility === 'PUBLIC' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700">
                  Public properties will be listed on your website and can be found by potential tenants through search engines.
                </p>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-4 pt-6 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2 text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Update Property
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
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
  Building
} from 'lucide-react';

interface UnitFormData {
  unitNumber: string;
  propertyId: string;
  description: string;
  bedrooms: number | '';
  bathrooms: number | '';
  squareFootage: number | '';
  rentAmount: number | '';
  status: string;
  amenities: string[];
  images: string[];
  visibility: 'PUBLIC' | 'PRIVATE';
}

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
}

interface AddressSuggestion {
  description: string;
  place_id: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

export default function EditUnitPage() {
  const router = useRouter();
  const params = useParams();
  const unitId = params.id as string;
  
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingUnit, setIsLoadingUnit] = useState(true);
  const [properties, setProperties] = useState<Property[]>([]);
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    rent: number;
    confidence: number;
  } | null>(null);
  const [isGeneratingAiSuggestion, setIsGeneratingAiSuggestion] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const [formData, setFormData] = useState<UnitFormData>({
    unitNumber: '',
    propertyId: '',
    description: '',
    bedrooms: '',
    bathrooms: '',
    squareFootage: '',
    rentAmount: '',
    status: 'vacant',
    amenities: [],
    images: [],
    visibility: 'PRIVATE'
  });

  const unitStatuses = [
    'vacant',
    'occupied',
    'maintenance',
    'reserved',
    'unavailable'
  ];

  const commonAmenities = [
    'Air Conditioning',
    'Heating',
    'Dishwasher',
    'Microwave',
    'Refrigerator',
    'Washer/Dryer',
    'Balcony/Patio',
    'Parking',
    'Gym Access',
    'Pool Access',
    'Storage',
    'Walk-in Closet',
    'Hardwood Floors',
    'Carpet',
    'Central Air',
    'Ceiling Fan',
    'Fireplace',
    'Garden View',
    'City View',
    'Mountain View'
  ];

  useEffect(() => {
    if (unitId) {
      fetchProperties();
      fetchUnit();
    }
  }, [unitId]);

  const fetchProperties = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch('/api/properties', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setProperties(data.properties || []);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
    }
  };

  const fetchUnit = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch(`/api/units/${unitId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const unit = data.unit;
        
        setFormData({
          unitNumber: unit.unitNumber || '',
          propertyId: unit.propertyId || '',
          description: unit.description || '',
          bedrooms: unit.bedrooms || '',
          bathrooms: unit.bathrooms || '',
          squareFootage: unit.squareFootage || '',
          rentAmount: unit.rentAmount || '',
          status: unit.status || 'vacant',
          amenities: unit.amenities || [],
          images: unit.images || [],
          visibility: unit.visibility || 'PRIVATE'
        });

        // Set selected property
        if (unit.propertyId) {
          const property = properties.find(p => p.id === unit.propertyId);
          setSelectedProperty(property || null);
        }
      }
    } catch (error) {
      console.error('Error fetching unit:', error);
    } finally {
      setIsLoadingUnit(false);
    }
  };

  const handleInputChange = (field: keyof UnitFormData, value: string | number | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-generate AI rent suggestion when relevant fields change
    if (['bedrooms', 'bathrooms', 'squareFootage'].includes(field) && selectedProperty) {
      generateAIRentSuggestion();
    }
  };

  const handlePropertyChange = (propertyId: string) => {
    const property = properties.find(p => p.id === propertyId);
    setSelectedProperty(property || null);
    setFormData(prev => ({ ...prev, propertyId }));
    
    if (property) {
      // Generate AI rent suggestion for the new property
      setTimeout(() => generateAIRentSuggestion(), 500);
    }
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const generateAIRentSuggestion = async () => {
    if (!selectedProperty || !formData.bedrooms || !formData.bathrooms) return;
    
    setIsGeneratingAiSuggestion(true);
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch('/api/ai/rent-suggestions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: selectedProperty.address,
          city: selectedProperty.city,
          state: selectedProperty.state,
          propertyType: 'Apartment', // Units are typically apartments
          bedrooms: formData.bedrooms,
          bathrooms: formData.bathrooms,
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
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`/api/units/${unitId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          bedrooms: formData.bedrooms || undefined,
          bathrooms: formData.bathrooms || undefined,
          squareFootage: formData.squareFootage || undefined,
          rentAmount: formData.rentAmount || undefined
        }),
      });

      if (response.ok) {
        router.push(`/units/${unitId}`);
      } else {
        console.error('Failed to update unit');
      }
    } catch (error) {
      console.error('Error updating unit:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingUnit) {
    return (
      <DashboardLayout title="Edit Unit" currentPath={`/units/${unitId}/edit`}>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Edit Unit" currentPath={`/units/${unitId}/edit`}>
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
            <h1 className="text-2xl font-semibold text-neutral-900">Edit Unit</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Update unit information and settings
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6">
          {/* Property Selection */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <Building className="w-5 h-5" />
              Property Selection
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Property *
              </label>
              <select
                required
                value={formData.propertyId}
                onChange={(e) => handlePropertyChange(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a property</option>
                {properties.map(property => (
                  <option key={property.id} value={property.id}>
                    {property.name} - {property.address}, {property.city}, {property.state}
                  </option>
                ))}
              </select>
            </div>

            {selectedProperty && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Selected Property:</strong> {selectedProperty.name}<br />
                  <strong>Address:</strong> {selectedProperty.address}, {selectedProperty.city}, {selectedProperty.state}
                </p>
              </div>
            )}
          </div>

          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <Home className="w-5 h-5" />
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Unit Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.unitNumber}
                  onChange={(e) => handleInputChange('unitNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 101, A, 2B"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Status *
                </label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {unitStatuses.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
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
                placeholder="Describe the unit features, layout, and highlights..."
              />
            </div>
          </div>

          {/* Unit Details */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Unit Details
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
                      Select a property and fill in unit details to get AI rent suggestions
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Manual Rent Override
                </label>
                <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
                  <p className="text-sm text-neutral-600">
                    You can manually set the rent amount above, or use the AI suggestion. The AI suggestion is based on market data for similar units in the area.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Amenities
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {commonAmenities.map(amenity => (
                <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityToggle(amenity)}
                    className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-neutral-700">{amenity}</span>
                </label>
              ))}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Custom Amenities
              </label>
              <input
                type="text"
                placeholder="Add custom amenities separated by commas..."
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onBlur={(e) => {
                  const customAmenities = e.target.value
                    .split(',')
                    .map(a => a.trim())
                    .filter(a => a && !commonAmenities.includes(a));
                  if (customAmenities.length > 0) {
                    setFormData(prev => ({
                      ...prev,
                      amenities: [...prev.amenities, ...customAmenities]
                    }));
                  }
                  e.target.value = '';
                }}
              />
            </div>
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
                  Public units will be listed on your website and can be found by potential tenants through search engines.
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
              disabled={isLoading || !formData.propertyId}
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
                  Update Unit
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

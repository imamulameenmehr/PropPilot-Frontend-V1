'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { cn } from '@/lib/utils';
import PropertyCreationWizard from '@/components/properties/PropertyCreationWizard';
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
  Upload,
  Image as ImageIcon,
  X,
  Link
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PropertyFormData {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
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
  amenities: string;
  images: string[];
  imageUrls: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
}

interface AddressSuggestion {
  description: string;
  place_id: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

export default function AddPropertyPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [showWizard, setShowWizard] = useState(true); // Show wizard first
  const [isLoading, setIsLoading] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    rent: number;
    confidence: number;
  } | null>(null);
  const [isGeneratingAiSuggestion, setIsGeneratingAiSuggestion] = useState(false);
  const [isGeneratingAiDescription, setIsGeneratingAiDescription] = useState(false);

  const [formData, setFormData] = useState<PropertyFormData>({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'USA',
    propertyType: 'Single Family',
    description: '',
    bedrooms: '',
    bathrooms: '',
    squareFootage: '',
    yearBuilt: '',
    rentAmount: '',
    rentPeriod: 'MONTHLY',
    status: 'ACTIVE',
    visibility: 'PRIVATE',
    amenities: '',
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

  // Handle address selection from wizard
  const handleAddressSelected = (addressData: {
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    latitude: number;
    longitude: number;
    placeId: string;
  }) => {
    // Pre-fill the form with selected address data
    setFormData(prev => ({
      ...prev,
      address: addressData.address,
      city: addressData.city,
      state: addressData.state,
      zipCode: addressData.postalCode,
      country: addressData.country || 'US',
    }));
    
    // Hide wizard and show form
    setShowWizard(false);
    
    // Generate AI rent suggestion and auto-fill form with the new address
    setTimeout(() => {
      generateAIRentSuggestion();
      generateAIFormAutoFill(addressData);
    }, 500);
  };

  // Handle skip wizard
  const handleSkipWizard = () => {
    setShowWizard(false);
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
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch('/api/ai/rent-suggestions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  const generateAIDescription = async () => {
    if (!formData.name || !formData.address) return;
    
    setIsGeneratingAiDescription(true);
    try {
      const response = await fetchWithAuth('/api/ai/generate-description', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          propertyType: formData.propertyType,
          bedrooms: formData.bedrooms,
          bathrooms: formData.bathrooms,
          squareFootage: formData.squareFootage,
          yearBuilt: formData.yearBuilt,
          rentAmount: formData.rentAmount
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.description) {
          setFormData(prev => ({
            ...prev,
            description: data.description
          }));
          console.log('✅ AI description generated successfully');
        }
      }
    } catch (error) {
      console.error('Error generating AI description:', error);
    } finally {
      setIsGeneratingAiDescription(false);
    }
  };

  const generateAIFormAutoFill = async (addressData: any) => {
    if (!addressData.address || !addressData.city || !addressData.state) return;
    
    setIsGeneratingAiSuggestion(true);
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch('/api/ai/property-analysis', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: addressData.address,
          city: addressData.city,
          state: addressData.state,
          zipCode: addressData.postalCode,
          country: addressData.country,
          coordinates: {
            lat: addressData.latitude,
            lng: addressData.longitude
          }
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          const analysis = data.data;
          
          // Auto-fill form with AI suggestions (only if fields are empty)
          setFormData(prev => ({
            ...prev,
            name: prev.name || analysis.suggestedName || '',
            propertyType: prev.propertyType || analysis.propertyType || 'Single Family',
            bedrooms: prev.bedrooms || analysis.bedrooms || 0,
            bathrooms: prev.bathrooms || analysis.bathrooms || 0,
            squareFootage: prev.squareFootage || analysis.squareFootage || 0,
            yearBuilt: prev.yearBuilt || analysis.yearBuilt || new Date().getFullYear(),
            description: prev.description || analysis.description || '',
            amenities: prev.amenities || (analysis.amenities ? analysis.amenities.join(', ') : ''),
            rentAmount: prev.rentAmount || analysis.rentRange?.optimal || 0,
          }));

          // Show toast notification about AI auto-fill
          toast({
            title: 'AI Auto-Fill Complete! 🤖',
            description: `Form auto-filled with AI suggestions (${analysis.confidence} confidence). You can modify any field as needed.`,
            variant: 'default',
          });
        }
      }
    } catch (error) {
      console.error('Failed to get AI property analysis:', error);
      toast({
        title: 'AI Auto-Fill Failed',
        description: 'Could not auto-fill form with AI suggestions. Please fill manually.',
        variant: 'destructive',
      });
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

      const response = await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country,
          propertyType: formData.propertyType,
          description: formData.description,
          bedrooms: formData.bedrooms || undefined,
          bathrooms: formData.bathrooms || undefined,
          squareFootage: formData.squareFootage || undefined,
          yearBuilt: formData.yearBuilt || undefined,
          rentAmount: formData.rentAmount || undefined,
          status: formData.status || 'ACTIVE',
          visibility: 'PRIVATE',
          // Include coordinates if available
          latitude: formData.latitude,
          longitude: formData.longitude,
          placeId: formData.placeId,
          // Now we can include the new fields since DB is migrated
          images: formData.imageUrls ? formData.imageUrls.split(',').map(url => url.trim()).filter(url => url) : [],
          amenities: formData.amenities ? formData.amenities.split(',').map(a => a.trim()).filter(a => a) : [],
          rentPeriod: formData.rentPeriod || 'MONTHLY'
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/properties/${data.property.id}`);
      } else {
        console.error('Failed to create property');
      }
    } catch (error) {
      console.error('Error creating property:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout title="Add Property" currentPath="/properties/add">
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
            <h1 className="text-2xl font-semibold text-neutral-900">Add New Property</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Create a new property in your portfolio
            </p>
          </div>
        </div>

        {/* Show wizard first, then form */}
        {showWizard ? (
          <PropertyCreationWizard
            onAddressSelected={handleAddressSelected}
            onSkip={handleSkipWizard}
          />
        ) : (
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
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-neutral-700">
                  Description
                </label>
                <button
                  type="button"
                  onClick={generateAIDescription}
                  disabled={isGeneratingAiDescription || !formData.name || !formData.address}
                  className="px-3 py-1 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                >
                  {isGeneratingAiDescription ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-3 h-3" />
                      AI Generate
                    </>
                  )}
                </button>
              </div>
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
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Country *
                </label>
                <select
                  required
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="AU">Australia</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="IT">Italy</option>
                  <option value="ES">Spain</option>
                  <option value="NL">Netherlands</option>
                  <option value="BE">Belgium</option>
                  <option value="CH">Switzerland</option>
                  <option value="AT">Austria</option>
                  <option value="SE">Sweden</option>
                  <option value="NO">Norway</option>
                  <option value="DK">Denmark</option>
                  <option value="FI">Finland</option>
                  <option value="IE">Ireland</option>
                  <option value="PT">Portugal</option>
                  <option value="GR">Greece</option>
                  <option value="PL">Poland</option>
                  <option value="CZ">Czech Republic</option>
                  <option value="HU">Hungary</option>
                  <option value="SK">Slovakia</option>
                  <option value="SI">Slovenia</option>
                  <option value="HR">Croatia</option>
                  <option value="BG">Bulgaria</option>
                  <option value="RO">Romania</option>
                  <option value="LT">Lithuania</option>
                  <option value="LV">Latvia</option>
                  <option value="EE">Estonia</option>
                  <option value="MT">Malta</option>
                  <option value="CY">Cyprus</option>
                  <option value="LU">Luxembourg</option>
                  <option value="JP">Japan</option>
                  <option value="KR">South Korea</option>
                  <option value="SG">Singapore</option>
                  <option value="HK">Hong Kong</option>
                  <option value="TW">Taiwan</option>
                  <option value="MY">Malaysia</option>
                  <option value="TH">Thailand</option>
                  <option value="PH">Philippines</option>
                  <option value="ID">Indonesia</option>
                  <option value="VN">Vietnam</option>
                  <option value="IN">India</option>
                  <option value="CN">China</option>
                  <option value="BR">Brazil</option>
                  <option value="MX">Mexico</option>
                  <option value="AR">Argentina</option>
                  <option value="CL">Chile</option>
                  <option value="CO">Colombia</option>
                  <option value="PE">Peru</option>
                  <option value="UY">Uruguay</option>
                  <option value="PY">Paraguay</option>
                  <option value="BO">Bolivia</option>
                  <option value="EC">Ecuador</option>
                  <option value="VE">Venezuela</option>
                  <option value="GY">Guyana</option>
                  <option value="SR">Suriname</option>
                  <option value="GF">French Guiana</option>
                  <option value="ZA">South Africa</option>
                  <option value="EG">Egypt</option>
                  <option value="MA">Morocco</option>
                  <option value="TN">Tunisia</option>
                  <option value="DZ">Algeria</option>
                  <option value="LY">Libya</option>
                  <option value="SD">Sudan</option>
                  <option value="ET">Ethiopia</option>
                  <option value="KE">Kenya</option>
                  <option value="UG">Uganda</option>
                  <option value="TZ">Tanzania</option>
                  <option value="RW">Rwanda</option>
                  <option value="BI">Burundi</option>
                  <option value="DJ">Djibouti</option>
                  <option value="SO">Somalia</option>
                  <option value="ER">Eritrea</option>
                  <option value="SS">South Sudan</option>
                  <option value="CF">Central African Republic</option>
                  <option value="TD">Chad</option>
                  <option value="CM">Cameroon</option>
                  <option value="GQ">Equatorial Guinea</option>
                  <option value="GA">Gabon</option>
                  <option value="CG">Republic of the Congo</option>
                  <option value="CD">Democratic Republic of the Congo</option>
                  <option value="AO">Angola</option>
                  <option value="ZM">Zambia</option>
                  <option value="ZW">Zimbabwe</option>
                  <option value="BW">Botswana</option>
                  <option value="NA">Namibia</option>
                  <option value="SZ">Eswatini</option>
                  <option value="LS">Lesotho</option>
                  <option value="MW">Malawi</option>
                  <option value="MZ">Mozambique</option>
                  <option value="MG">Madagascar</option>
                  <option value="MU">Mauritius</option>
                  <option value="SC">Seychelles</option>
                  <option value="KM">Comoros</option>
                  <option value="YT">Mayotte</option>
                  <option value="RE">Réunion</option>
                </select>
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

              {/* Rent Period */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Rent Period
                </label>
                <select
                  value={formData.rentPeriod || 'MONTHLY'}
                  onChange={(e) => handleInputChange('rentPeriod', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="QUARTERLY">Quarterly</option>
                  <option value="YEARLY">Yearly</option>
                </select>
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
            
            <div className="space-y-4">
              {/* Image URLs */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Image URLs (comma-separated)
                </label>
                <div className="relative">
                  <Link className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
                  <textarea
                    value={formData.imageUrls}
                    onChange={(e) => handleInputChange('imageUrls', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                    rows={3}
                  />
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  Add multiple image URLs separated by commas. These will be displayed in the property gallery.
                </p>
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Upload Images
                </label>
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <Upload className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
                  <p className="text-sm text-neutral-600 mb-2">
                    Drag and drop images here, or click to select
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      // For now, we'll just show the file names
                      // In a real implementation, you'd upload these to a cloud storage service
                      const fileNames = files.map(f => f.name);
                      setFormData(prev => ({
                        ...prev,
                        images: [...prev.images, ...fileNames]
                      }));
                      toast({
                        title: 'Images Selected',
                        description: `${files.length} image(s) selected. Note: File upload functionality needs backend implementation.`,
                        variant: 'default',
                      });
                    }}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Select Images
                  </label>
                  <p className="text-xs text-neutral-500 mt-2">
                    PNG, JPG, GIF up to 10MB each
                  </p>
                </div>
              </div>

              {/* Selected Images Preview */}
              {(formData.images.length > 0 || formData.imageUrls.trim()) && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Selected Images
                  </label>
                  <div className="space-y-2">
                    {/* File uploads */}
                    {formData.images.map((image, index) => (
                      <div key={index} className="flex items-center justify-between bg-neutral-50 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-neutral-500" />
                          <span className="text-sm text-neutral-700">{image}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== index)
                            }));
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    
                    {/* URL images */}
                    {formData.imageUrls.trim() && (
                      <div className="flex items-center justify-between bg-blue-50 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Link className="w-4 h-4 text-blue-500" />
                          <span className="text-sm text-blue-700">
                            {formData.imageUrls.split(',').length} URL(s) added
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Property Status & Visibility */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Status & Visibility Settings
            </h2>
            
            {/* Property Status */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Property Status
              </label>
              <select
                value={formData.status || 'ACTIVE'}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ACTIVE">Active - Available for rent</option>
                <option value="INACTIVE">Inactive - Not available</option>
                <option value="MAINTENANCE">Under Maintenance</option>
              </select>
            </div>
            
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
                  Creating...
                </>
              ) : (
                'Create Property'
              )}
            </button>
          </div>
        </form>
        )}
      </div>
    </DashboardLayout>
  );
}


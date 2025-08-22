'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft,
  Home,
  Bed,
  Bath,
  Square,
  DollarSign,
  FileText,
  Upload,
  Image as ImageIcon,
  X,
  Link,
  Loader2
} from 'lucide-react';

interface UnitFormData {
  unitNumber: string;
  rent: number | '';
  bedrooms: number | '';
  bathrooms: number | '';
  squareFootage: number | '';
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
  description: string;
  amenities: string;
  images: string[];
  imageUrls: string;
}

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
}

export default function AddUnitToPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const propertyId = params.id as string;
  
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProperty, setIsLoadingProperty] = useState(true);

  const [formData, setFormData] = useState<UnitFormData>({
    unitNumber: '',
    rent: '',
    bedrooms: '',
    bathrooms: '',
    squareFootage: '',
    status: 'AVAILABLE',
    description: '',
    amenities: '',
    images: [],
    imageUrls: ''
  });

  useEffect(() => {
    if (propertyId) {
      fetchPropertyDetails();
    }
  }, [propertyId]);

  const fetchPropertyDetails = async () => {
    try {
      setIsLoadingProperty(true);
      const response = await fetchWithAuth(`/api/properties/${propertyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        setProperty(data.property);
      } else {
        toast({
          title: 'Error',
          description: 'Failed to load property details',
          variant: 'destructive',
        });
        router.push('/properties');
      }
    } catch (error) {
      console.error('Error fetching property details:', error);
      toast({
        title: 'Error',
        description: 'Failed to load property details',
        variant: 'destructive',
      });
      router.push('/properties');
    } finally {
      setIsLoadingProperty(false);
    }
  };

  const handleInputChange = (field: keyof UnitFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Prepare the data for submission
      const submitData = {
        ...formData,
        propertyId,
        amenities: formData.amenities.split(',').map(a => a.trim()).filter(Boolean),
        images: [
          ...formData.images,
          ...formData.imageUrls.split(',').map(url => url.trim()).filter(Boolean)
        ]
      };

      const response = await fetchWithAuth('/api/units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: 'Success! 🎉',
          description: `Unit ${formData.unitNumber} has been added successfully`,
          variant: 'default',
        });
        
        // Redirect to the property units page
        router.push(`/properties/${propertyId}/units`);
      } else {
        const errorData = await response.json();
        toast({
          title: 'Error',
          description: errorData.error || 'Failed to create unit',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error creating unit:', error);
      toast({
        title: 'Error',
        description: 'Failed to create unit. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingProperty) {
    return (
      <DashboardLayout title="Add Unit" currentPath="/properties">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-neutral-200 rounded animate-pulse"></div>
            <div className="h-8 bg-neutral-200 rounded w-64 animate-pulse"></div>
          </div>
          <div className="h-96 bg-neutral-200 rounded-2xl animate-pulse"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!property) {
    return (
      <DashboardLayout title="Property Not Found" currentPath="/properties">
        <div className="text-center py-12">
          <Home className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-neutral-900 mb-2">Property not found</h3>
          <p className="text-neutral-500 mb-6">
            The property you're looking for doesn't exist or you don't have access to it.
          </p>
          <button
            onClick={() => router.push('/properties')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Back to Properties
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={`Add Unit to ${property.name}`} currentPath="/properties">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push(`/properties/${propertyId}/units`)}
            className="flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-neutral-600" />
          </button>
          
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Add New Unit</h1>
            <p className="text-neutral-500">
              Adding unit to {property.name} • {property.address}, {property.city}, {property.state}
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <Home className="w-5 h-5" />
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  placeholder="e.g., 101, A1, 2B"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value as 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE')}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="OCCUPIED">Occupied</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </select>
              </div>
            </div>
          </div>

          {/* Unit Details */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Unit Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  <Bed className="w-4 h-4 inline mr-1" />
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
                  <Bath className="w-4 h-4 inline mr-1" />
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
                  <Square className="w-4 h-4 inline mr-1" />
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
                  <DollarSign className="w-4 h-4 inline mr-1" />
                  Monthly Rent
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.rent}
                  onChange={(e) => handleInputChange('rent', e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
                placeholder="Describe the unit features, layout, or any special notes..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Amenities (comma-separated)
              </label>
              <input
                type="text"
                value={formData.amenities}
                onChange={(e) => handleInputChange('amenities', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Air Conditioning, Balcony, In-unit Laundry, Parking"
              />
            </div>
          </div>

          {/* Unit Images */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6">
            <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Unit Images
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
                </div>
              </div>

              {/* Selected Images Preview */}
              {(formData.images.length > 0 || formData.imageUrls.trim()) && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Selected Images
                  </label>
                  <div className="space-y-2">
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

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => router.push(`/properties/${propertyId}/units`)}
              className="px-6 py-3 border border-neutral-200 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Unit...
                </>
              ) : (
                'Create Unit'
              )}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

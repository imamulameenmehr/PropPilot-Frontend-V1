'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import PropertyNavigation from '@/components/properties/PropertyNavigation';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { cn } from '@/lib/utils';
import { 
  ArrowLeft,
  Edit,
  Trash2,
  Home,
  MapPin,
  DollarSign,
  Users,
  Calendar,
  TrendingUp,
  Camera,
  Plus,
  Building,
  Bed,
  Bath,
  Square,
  Eye,
  MoreHorizontal,
  Globe,
  EyeOff,
  Loader2,
  FileText
} from 'lucide-react';

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode?: string;
  country?: string;
  propertyType: string;
  description?: string;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  yearBuilt?: number;
  rentAmount?: number;
  rentPeriod?: string;
  status?: string;
  visibility?: 'PUBLIC' | 'PRIVATE';
  images?: string[];
  amenities?: string[];
  placeId?: string;
  latitude?: number;
  longitude?: number;
  aiSuggestedRent?: number;
  aiSuggestedArea?: number;
  aiDataSource?: string;
  aiDataConfidence?: number;
  seoUrl?: string;
  externalViews?: number;
  externalInquiries?: number;
  units?: Unit[];
  documents?: any[];
  organization?: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface Unit {
  id: string;
  unitNumber: string;
  rent?: number;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  status: string;
  leases?: Lease[];
}

interface Lease {
  id: string;
  status: string;
  tenant?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export default function PropertyDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.id as string;
  
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (propertyId) {
      fetchPropertyDetails();
    }
  }, [propertyId]);

  const fetchPropertyDetails = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`/api/properties/${propertyId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setProperty(data.property);
      } else {
        console.error('Failed to fetch property details');
        router.push('/properties');
      }
    } catch (error) {
      console.error('Error fetching property details:', error);
      router.push('/properties');
    } finally {
      setIsLoading(false);
    }
  };

  const getOccupiedUnits = () => {
    if (!property?.units) return 0;
    return property.units.filter(unit => 
      unit.leases?.some(lease => lease.status === 'ACTIVE')
    ).length;
  };

  const getOccupancyRate = () => {
    const totalUnits = property?.units?.length || 0;
    const occupiedUnits = getOccupiedUnits();
    return totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
  };

  const getTotalRevenue = () => {
    if (!property?.units) return 0;
    return property.units.reduce((total, unit) => {
      return total + (unit.rent || 0);
    }, 0);
  };

  const updateVisibility = async (newVisibility: 'PUBLIC' | 'PRIVATE') => {
    if (!property) return;
    
    setIsUpdatingVisibility(true);
    try {
      const response = await fetchWithAuth(`/api/properties/${propertyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          visibility: newVisibility,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setProperty(prev => prev ? { ...prev, visibility: newVisibility } : null);
        
        // Show success message
        console.log(`Property visibility updated to ${newVisibility}`);
      } else {
        const errorData = await response.json();
        console.error('Failed to update property visibility:', errorData);
      }
    } catch (error) {
      console.error('Error updating property visibility:', error);
    } finally {
      setIsUpdatingVisibility(false);
    }
  };

  const deleteProperty = async () => {
    if (!property) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete "${property.name}"? This action cannot be undone and will also delete all associated units, leases, and documents.`
    );
    
    if (!confirmed) return;
    
    setIsDeleting(true);
    try {
      const response = await fetchWithAuth(`/api/properties/${propertyId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        console.log('Property deleted successfully');
        router.push('/properties');
      } else {
        console.error('Failed to delete property');
        alert('Failed to delete property. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('An error occurred while deleting the property. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Property Details" currentPath="/properties">
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-neutral-200 rounded animate-pulse"></div>
            <div className="h-8 bg-neutral-200 rounded w-64 animate-pulse"></div>
          </div>

          {/* Content Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="h-80 bg-neutral-200 rounded-2xl animate-pulse"></div>
              <div className="space-y-4">
                <div className="h-6 bg-neutral-200 rounded w-3/4 animate-pulse"></div>
                <div className="h-4 bg-neutral-200 rounded w-full animate-pulse"></div>
                <div className="h-4 bg-neutral-200 rounded w-2/3 animate-pulse"></div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="h-40 bg-neutral-200 rounded-2xl animate-pulse"></div>
              <div className="h-60 bg-neutral-200 rounded-2xl animate-pulse"></div>
            </div>
          </div>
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
    <DashboardLayout title={property.name} currentPath="/properties">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/properties')}
              className="flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-neutral-600" />
            </button>
            
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900">{property.name}</h1>
              <div className="flex items-center gap-1 text-neutral-500 text-sm mt-1">
                <MapPin className="w-4 h-4" />
                <span>{property.address}, {property.city}, {property.state}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Visibility Toggle */}
            <div className="flex items-center gap-2 px-3 py-2 bg-white border border-neutral-200 rounded-lg">
              <div className="flex items-center gap-2">
                {property.visibility === 'PUBLIC' ? (
                  <Globe className="w-4 h-4 text-green-600" />
                ) : (
                  <EyeOff className="w-4 h-4 text-neutral-500" />
                )}
                <span className="text-sm font-medium text-neutral-700">
                  {property.visibility === 'PUBLIC' ? 'Public' : 'Private'}
                </span>
              </div>
              
              <div className="flex items-center">
                <button
                  onClick={() => updateVisibility(property.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC')}
                  disabled={isUpdatingVisibility}
                  className={cn(
                    "relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                    property.visibility === 'PUBLIC' ? 'bg-green-600' : 'bg-neutral-300'
                  )}
                >
                  {isUpdatingVisibility ? (
                    <Loader2 className="w-3 h-3 text-white animate-spin mx-auto" />
                  ) : (
                    <span
                      className={cn(
                        "inline-block h-3 w-3 transform rounded-full bg-white transition-transform",
                        property.visibility === 'PUBLIC' ? 'translate-x-5' : 'translate-x-1'
                      )}
                    />
                  )}
                </button>
              </div>
            </div>
            
            <button
              onClick={() => router.push(`/properties/${property.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
            >
              <Edit className="w-4 h-4" />
              Edit Property
            </button>
            
            <button 
              onClick={deleteProperty}
              disabled={isDeleting}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Delete
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <PropertyNavigation 
          propertyId={propertyId} 
          currentPage="overview" 
          unitsCount={property.units?.length || 0}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Images */}
            <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
              <div className="relative h-80">
                {property.images && property.images.length > 0 ? (
                  <>
                    <img
                      src={property.images[selectedImageIndex]}
                      alt={property.name}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Image Navigation */}
                    {property.images.length > 1 && (
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                        {property.images.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={cn(
                              "w-3 h-3 rounded-full transition-colors",
                              selectedImageIndex === index ? "bg-white" : "bg-white/50"
                            )}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                      <p className="text-blue-600 font-medium">No photos yet</p>
                      <button className="mt-2 text-sm text-blue-500 hover:underline">
                        Add photos
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Property Type Badge */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 text-neutral-700 text-sm font-medium rounded-lg">
                    {property.propertyType}
                  </span>
                </div>
              </div>
            </div>

            {/* Property Information */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Property Information</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                {property.bedrooms && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                      <Bed className="w-4 h-4" />
                      <span>Bedrooms</span>
                    </div>
                    <span className="font-semibold text-neutral-900">{property.bedrooms}</span>
                  </div>
                )}
                
                {property.bathrooms && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                      <Bath className="w-4 h-4" />
                      <span>Bathrooms</span>
                    </div>
                    <span className="font-semibold text-neutral-900">{property.bathrooms}</span>
                  </div>
                )}
                
                {property.squareFootage && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                      <Square className="w-4 h-4" />
                      <span>Sq Ft</span>
                    </div>
                    <span className="font-semibold text-neutral-900">{property.squareFootage.toLocaleString()}</span>
                  </div>
                )}
                
                {property.yearBuilt && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                      <Calendar className="w-4 h-4" />
                      <span>Built</span>
                    </div>
                    <span className="font-semibold text-neutral-900">{property.yearBuilt}</span>
                  </div>
                )}
              </div>

              {/* Additional Details */}
              <div className="border-t border-neutral-200 pt-4 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Address:</span>
                    <span className="font-medium text-neutral-900">
                      {property.address}, {property.city}, {property.state} {property.zipCode}
                      {property.country && property.country !== 'USA' && `, ${property.country}`}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Property Type:</span>
                    <span className="font-medium text-neutral-900">{property.propertyType}</span>
                  </div>
                  
                  {property.status && (
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Status:</span>
                      <span className={cn(
                        "font-medium px-2 py-1 rounded-full text-xs",
                        property.status === 'ACTIVE' ? "bg-green-100 text-green-800" :
                        property.status === 'INACTIVE' ? "bg-red-100 text-red-800" :
                        "bg-yellow-100 text-yellow-800"
                      )}>
                        {property.status === 'ACTIVE' ? 'Active' :
                         property.status === 'INACTIVE' ? 'Inactive' :
                         property.status === 'MAINTENANCE' ? 'Under Maintenance' : property.status}
                      </span>
                    </div>
                  )}
                  
                  {property.visibility && (
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Visibility:</span>
                      <span className={cn(
                        "font-medium px-2 py-1 rounded-full text-xs",
                        property.visibility === 'PUBLIC' ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"
                      )}>
                        {property.visibility === 'PUBLIC' ? 'Public' : 'Private'}
                      </span>
                    </div>
                  )}
                  
                  {property.rentAmount && (
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Base Rent:</span>
                      <span className="font-medium text-neutral-900">
                        ${property.rentAmount.toLocaleString()}
                        {property.rentPeriod && property.rentPeriod !== 'MONTHLY' && (
                          <span className="text-sm text-neutral-500">
                            /{property.rentPeriod.toLowerCase()}
                          </span>
                        )}
                        {(!property.rentPeriod || property.rentPeriod === 'MONTHLY') && (
                          <span className="text-sm text-neutral-500">/month</span>
                        )}
                      </span>
                    </div>
                  )}

                  {/* AI Suggestions */}
                  {property.aiSuggestedRent && (
                    <div className="flex justify-between">
                      <span className="text-neutral-600">AI Suggested Rent:</span>
                      <span className="font-medium text-purple-700">
                        ${property.aiSuggestedRent.toLocaleString()}/month
                        {property.aiDataConfidence && (
                          <span className="text-xs text-purple-500 ml-1">
                            ({Math.round(property.aiDataConfidence * 100)}% confidence)
                          </span>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Location Data */}
                  {(property.latitude && property.longitude) && (
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Coordinates:</span>
                      <span className="font-medium text-neutral-900 text-sm">
                        {property.latitude.toFixed(6)}, {property.longitude.toFixed(6)}
                      </span>
                    </div>
                  )}

                  {/* Analytics */}
                  {(property.externalViews || property.externalInquiries) && (
                    <div className="flex justify-between">
                      <span className="text-neutral-600">External Activity:</span>
                      <span className="font-medium text-neutral-900 text-sm">
                        {property.externalViews || 0} views, {property.externalInquiries || 0} inquiries
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Created:</span>
                    <span className="font-medium text-neutral-900">
                      {new Date(property.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-neutral-600">Last Updated:</span>
                    <span className="font-medium text-neutral-900">
                      {new Date(property.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              
              {property.description && (
                <div className="mb-4">
                  <h4 className="font-medium text-neutral-900 mb-2">Description</h4>
                  <p className="text-neutral-600 text-sm leading-relaxed">{property.description}</p>
                </div>
              )}

              {/* Amenities */}
              {property.amenities && property.amenities.length > 0 && (
                <div>
                  <h4 className="font-medium text-neutral-900 mb-2">Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full border border-blue-200"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Units */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-neutral-900">
                  Units ({property.units?.length || 0})
                </h3>
                <button
                  onClick={() => router.push(`/properties/${property.id}/units/add`)}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Unit
                </button>
              </div>
              
              {property.units && property.units.length > 0 ? (
                <div className="space-y-3">
                  {property.units.map((unit) => {
                    const activeLease = unit.leases?.find(lease => lease.status === 'ACTIVE');
                    const isOccupied = !!activeLease;
                    
                    return (
                      <div
                        key={unit.id}
                        className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-100">
                            <Building className="w-6 h-6 text-blue-600" />
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-neutral-900">Unit {unit.unitNumber}</h4>
                            <div className="flex items-center gap-4 text-sm text-neutral-500">
                              {unit.bedrooms && <span>{unit.bedrooms} bed</span>}
                              {unit.bathrooms && <span>{unit.bathrooms} bath</span>}
                              {unit.squareFootage && <span>{unit.squareFootage} sqft</span>}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="font-medium text-neutral-900">
                              ${unit.rent?.toLocaleString() || 'N/A'}/month
                            </div>
                            <div className={cn(
                              "text-sm font-medium",
                              isOccupied ? "text-green-600" : "text-yellow-600"
                            )}>
                              {isOccupied ? 'Occupied' : 'Vacant'}
                            </div>
                          </div>
                          
                          <button
                            onClick={() => router.push(`/units/${unit.id}`)}
                            className="flex items-center gap-1 px-3 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            View
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Building className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                  <p className="text-neutral-500 mb-4">No units added yet</p>
                  <button
                    onClick={() => router.push(`/properties/${property.id}/units/add`)}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Add First Unit
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Stats */}
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Key Metrics</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600">Total Units</span>
                  <span className="font-semibold text-neutral-900">{property.units?.length || 0}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600">Occupied</span>
                  <span className="font-semibold text-green-600">{getOccupiedUnits()}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600">Vacant</span>
                  <span className="font-semibold text-yellow-600">
                    {(property.units?.length || 0) - getOccupiedUnits()}
                  </span>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                  <span className="text-neutral-600">Occupancy Rate</span>
                  <span className="font-semibold text-neutral-900">{getOccupancyRate()}%</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600">Monthly Revenue</span>
                  <span className="font-semibold text-green-600">${getTotalRevenue().toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Quick Actions</h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => router.push(`/properties/${property.id}/analytics`)}
                  className="w-full flex items-center gap-3 p-3 text-left rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors"
                >
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-neutral-900">View Analytics</span>
                </button>
                
                <button
                  onClick={() => router.push(`/properties/${property.id}/units`)}
                  className="w-full flex items-center gap-3 p-3 text-left rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors"
                >
                  <Building className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-neutral-900">Manage Units</span>
                </button>
                
                <button
                  onClick={() => router.push(`/properties/${property.id}/documents`)}
                  className="w-full flex items-center gap-3 p-3 text-left rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors"
                >
                  <Eye className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-neutral-900">Documents</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

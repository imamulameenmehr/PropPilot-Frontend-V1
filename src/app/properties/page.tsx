'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { cn } from '@/lib/utils';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreHorizontal, 
  Eye,
  Edit,
  Trash2,
  Home,
  MapPin,
  DollarSign,
  Users,
  Globe,
  EyeOff,
  TrendingUp
} from 'lucide-react';
import { useSession } from '@/lib/session/SessionProvider';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  propertyType: string;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  rentAmount?: number;
  aiSuggestedRent?: number;
  aiDataConfidence?: number;
  visibility?: 'PUBLIC' | 'PRIVATE';
  seoUrl?: string;
  externalViews?: number;
  externalInquiries?: number;
  images?: string[];
  units?: any[];
  _count?: {
    units: number;
    documents: number;
  };
  createdAt: string;
  status?: string;
}

interface PropertiesResponse {
  properties: Property[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function PropertiesPage() {
  const { sessionData } = useSession();
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  // Get user role from session data instead of making API call
  const userRole = sessionData?.role || '';

  useEffect(() => {
    fetchProperties();
  }, [pagination.page, statusFilter, typeFilter, searchQuery]);

  const togglePropertyVisibility = async (propertyId: string, currentVisibility: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const newVisibility = currentVisibility === 'PRIVATE' ? 'PUBLIC' : 'PRIVATE';
      
      const response = await fetch(`/api/properties/${propertyId}/visibility`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ visibility: newVisibility }),
      });

      if (response.ok) {
        // Update the property in the local state
        setProperties(prev => prev.map(prop => 
          prop.id === propertyId 
            ? { ...prop, visibility: newVisibility }
            : prop
        ));
      }
    } catch (error) {
      console.error('Error toggling property visibility:', error);
    }
  };

  const fetchProperties = async () => {
    try {
      setIsLoading(true);
      
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });

      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter) params.append('status', statusFilter);
      if (typeFilter) params.append('type', typeFilter);

      const response = await fetchWithAuth(`/api/properties?${params}`, {
        method: 'GET',
        headers: { 
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data: PropertiesResponse = await response.json();
        setProperties(data.properties || []);
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0
        }));
      } else {
        console.error('Failed to fetch properties:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const getOccupiedUnits = (property: Property) => {
    if (!property.units) return 0;
    return property.units.filter(unit => 
      unit.leases?.some((lease: any) => lease.status === 'ACTIVE')
    ).length;
  };

  const getOccupancyRate = (property: Property) => {
    const totalUnits = property._count?.units || property.units?.length || 0;
    const occupiedUnits = getOccupiedUnits(property);
    return totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Properties" currentPath="/properties">
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between">
            <div className="h-8 bg-neutral-200 rounded w-48 animate-pulse"></div>
            <div className="h-10 bg-neutral-200 rounded w-32 animate-pulse"></div>
          </div>

          {/* Filters Skeleton */}
          <div className="flex items-center gap-4">
            <div className="h-10 bg-neutral-200 rounded w-64 animate-pulse"></div>
            <div className="h-10 bg-neutral-200 rounded w-24 animate-pulse"></div>
          </div>

          {/* Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden animate-pulse">
                <div className="h-48 bg-neutral-200"></div>
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-neutral-200 rounded w-3/4"></div>
                  <div className="h-4 bg-neutral-200 rounded w-full"></div>
                  <div className="flex gap-4">
                    <div className="h-4 bg-neutral-200 rounded w-16"></div>
                    <div className="h-4 bg-neutral-200 rounded w-16"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Properties" currentPath="/properties">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Properties</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage your property portfolio ({pagination.total} total)
            </p>
          </div>
          
          {userRole !== 'MANAGER' && (
            <button
              onClick={() => router.push('/properties/add')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Property
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search properties..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-white border border-neutral-200 rounded-lg text-sm placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="Single Family">Single Family</option>
            <option value="Apartment">Apartment</option>
            <option value="Duplex">Duplex</option>
            <option value="Townhouse">Townhouse</option>
          </select>
        </div>

        {/* Properties Grid */}
        {properties.length === 0 ? (
          <div className="text-center py-12">
            <Home className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No properties found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter || typeFilter
                ? 'Try adjusting your search criteria'
                : 'Get started by adding your first property'
              }
            </p>
            {!searchQuery && !statusFilter && !typeFilter && (
              <button
                onClick={() => router.push('/properties/add')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Add Your First Property
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <div
                key={property.id}
                onClick={() => router.push(`/properties/${property.id}`)}
                className="bg-white rounded-2xl border border-neutral-200 overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-[1.02] hover:border-blue-300"
              >
                {/* Property Image */}
                <div className="relative h-48 bg-gradient-to-br from-blue-100 to-blue-200">
                  {property.images && property.images.length > 0 ? (
                    <img
                      src={property.images[0]}
                      alt={property.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Home className="w-16 h-16 text-blue-400" />
                    </div>
                  )}
                  
                  {/* Property Type Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-1 bg-white/90 text-neutral-700 text-xs font-medium rounded-md">
                      {property.propertyType}
                    </span>
                  </div>
                  
                  {/* Visibility Badge */}
                  <div className="absolute top-3 left-20">
                    <span className={cn(
                      "px-2 py-1 text-xs font-medium rounded-md",
                      property.visibility === 'PUBLIC' 
                        ? "bg-green-100 text-green-700" 
                        : "bg-neutral-100 text-neutral-700"
                    )}>
                      {property.visibility === 'PUBLIC' ? 'Public' : 'Private'}
                    </span>
                  </div>
                  
                  {/* Action Menu */}
                  <div className="absolute top-3 right-3">
                    <div className="relative group">
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 bg-white/90 rounded-lg hover:bg-white transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4 text-neutral-600" />
                      </button>
                      
                      {/* Dropdown Menu */}
                      <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/properties/${property.id}`);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/properties/${property.id}/edit`);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePropertyVisibility(property.id, property.visibility || 'PRIVATE');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                        >
                          {property.visibility === 'PUBLIC' ? (
                            <>
                              <EyeOff className="w-4 h-4" />
                              Make Private
                            </>
                          ) : (
                            <>
                              <Globe className="w-4 h-4" />
                              Make Public
                            </>
                          )}
                        </button>
                        {userRole !== 'MANAGER' && (
                          <button 
                            onClick={(e) => e.stopPropagation()}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Property Details */}
                <div className="p-6">
                  <h3 className="font-semibold text-neutral-900 text-lg mb-2 leading-tight">
                    {property.name}
                  </h3>
                  
                  <div className="flex items-center gap-1 text-neutral-500 text-sm mb-4">
                    <MapPin className="w-4 h-4" />
                    <span>{property.address}, {property.city}, {property.state}</span>
                  </div>
                  
                  {/* Property Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                        <Home className="w-4 h-4" />
                        <span>Units</span>
                      </div>
                      <span className="font-semibold text-neutral-900">
                        {property._count?.units || property.units?.length || 0}
                      </span>
                    </div>
                    
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                        <Users className="w-4 h-4" />
                        <span>Occupancy</span>
                      </div>
                      <span className="font-semibold text-neutral-900">
                        {getOccupancyRate(property)}%
                      </span>
                    </div>
                  </div>
                  
                  {/* Rent Display */}
                  {property.rentAmount && (
                    <div className="flex items-center gap-1 text-green-600 font-semibold">
                      <DollarSign className="w-4 h-4" />
                      <span>${property.rentAmount.toLocaleString()}/month</span>
                    </div>
                  )}
                  
                  {/* AI Rent Suggestion */}
                  {property.aiSuggestedRent && !property.rentAmount && (
                    <div className="flex items-center gap-1 text-blue-600 font-semibold">
                      <TrendingUp className="w-4 h-4" />
                      <span>AI Suggests: ${property.aiSuggestedRent.toLocaleString()}/month</span>
                      {property.aiDataConfidence && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          {Math.round(property.aiDataConfidence * 100)}% confidence
                        </span>
                      )}
                    </div>
                  )}
                  
                  {/* External Analytics (for public properties) */}
                  {property.visibility === 'PUBLIC' && (
                    <div className="flex items-center gap-4 text-xs text-neutral-500 mt-2 pt-2 border-t border-neutral-100">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {property.externalViews || 0} views
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {property.externalInquiries || 0} inquiries
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              disabled={pagination.page === 1}
              className="px-3 py-2 text-sm font-medium text-neutral-600 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {[...Array(Math.min(5, pagination.pages))].map((_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={i}
                  onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                  className={cn(
                    "px-3 py-2 text-sm font-medium rounded-lg",
                    pagination.page === pageNum
                      ? "bg-blue-600 text-white"
                      : "text-neutral-600 bg-white border border-neutral-200 hover:bg-neutral-50"
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
            
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.min(pagination.pages, prev.page + 1) }))}
              disabled={pagination.page === pagination.pages}
              className="px-3 py-2 text-sm font-medium text-neutral-600 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
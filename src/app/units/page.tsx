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
  Building,
  MapPin,
  DollarSign,
  Users,
  Bed,
  Bath,
  Square,
  Globe,
  EyeOff,
  TrendingUp,
  FileText,
  Wrench
} from 'lucide-react';
import { useSession } from '@/lib/session/SessionProvider';

interface Unit {
  id: string;
  unitNumber: string;
  rent?: number;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  status: string;
  description?: string;
  amenities?: string[];
  images?: string[];
  visibility?: 'PUBLIC' | 'PRIVATE';
  seoUrl?: string;
  externalViews?: number;
  externalInquiries?: number;
  property: {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
  };
  leases?: Lease[];
  _count?: {
    leases: number;
  };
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

interface UnitsResponse {
  availableUnits: Unit[];
}

export default function UnitsPage() {
  const { sessionData } = useSession();
  const router = useRouter();
  const [units, setUnits] = useState<Unit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });
  const [properties, setProperties] = useState<any[]>([]);

  // Get user role from session data instead of making API call
  const userRole = sessionData?.role || '';

  useEffect(() => {
    fetchUnits();
    fetchProperties();
  }, [statusFilter, propertyFilter, searchQuery]);

  const toggleUnitVisibility = async (unitId: string, currentVisibility: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const newVisibility = currentVisibility === 'PRIVATE' ? 'PUBLIC' : 'PRIVATE';
      
      const response = await fetch(`/api/units/${unitId}/visibility`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ visibility: newVisibility }),
      });

      if (response.ok) {
        // Update the unit in the local state
        setUnits(prev => prev.map(unit => 
          unit.id === unitId 
            ? { ...unit, visibility: newVisibility }
            : unit
        ));
      }
    } catch (error) {
      console.error('Error toggling unit visibility:', error);
    }
  };

  const handleCreateLease = (unitId: string) => {
    router.push(`/leases/new?unitId=${unitId}`);
  };

  const handleCreateMaintenance = (unitId: string) => {
    router.push(`/maintenance/new?unitId=${unitId}`);
  };

  const fetchUnits = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (propertyFilter) params.append('propertyId', propertyFilter);
      if (statusFilter) params.append('status', statusFilter);

      const response = await fetch(`/api/units?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data: UnitsResponse = await response.json();
        setUnits(data.availableUnits || []);
      } else {
        console.error('Failed to fetch units');
      }
    } catch (error) {
      console.error('Error fetching units:', error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'vacant':
        return 'text-yellow-600 bg-yellow-100';
      case 'occupied':
        return 'text-green-600 bg-green-100';
      case 'maintenance':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-neutral-600 bg-neutral-100';
    }
  };

  const getCurrentTenant = (unit: Unit) => {
    const activeLease = unit.leases?.find(lease => lease.status === 'ACTIVE');
    return activeLease?.tenant;
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Units" currentPath="/units">
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between">
            <div className="h-8 bg-neutral-200 rounded w-48 animate-pulse"></div>
            <div className="h-10 bg-neutral-200 rounded w-32 animate-pulse"></div>
          </div>

          {/* Filters Skeleton */}
          <div className="flex items-center gap-4">
            <div className="h-10 bg-neutral-200 rounded w-64 animate-pulse"></div>
            <div className="h-10 bg-neutral-200 rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-neutral-200 rounded w-32 animate-pulse"></div>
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
    <DashboardLayout title="Units" currentPath="/units">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Units</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage individual units across your properties ({units.length} total)
            </p>
          </div>
          
          {userRole !== 'MANAGER' && (
            <button
              onClick={() => router.push('/properties')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Unit to Property
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search units..."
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
            <option value="vacant">Vacant</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance</option>
          </select>
          
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Properties</option>
            {properties.map(property => (
              <option key={property.id} value={property.id}>{property.name}</option>
            ))}
          </select>
        </div>

        {/* Units Grid */}
        {units.length === 0 ? (
          <div className="text-center py-12">
            <Building className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No units found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter || propertyFilter
                ? 'Try adjusting your search criteria'
                : 'Add units to your properties to get started'
              }
            </p>
            {!searchQuery && !statusFilter && !propertyFilter && (
              <button
                onClick={() => router.push('/properties')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Manage Properties
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {units.map((unit) => {
              const currentTenant = getCurrentTenant(unit);
              
              return (
                <div
                  key={unit.id}
                  className="bg-white rounded-2xl border border-neutral-200 overflow-hidden hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Unit Image */}
                  <div className="relative h-48 bg-gradient-to-br from-green-100 to-green-200">
                    {unit.images && unit.images.length > 0 ? (
                      <img
                        src={unit.images[0]}
                        alt={`Unit ${unit.unitNumber}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Building className="w-16 h-16 text-green-400" />
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3">
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        getStatusColor(unit.status)
                      )}>
                        {unit.status.charAt(0).toUpperCase() + unit.status.slice(1)}
                      </span>
                    </div>
                    
                    {/* Visibility Badge */}
                    <div className="absolute top-3 left-20">
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        unit.visibility === 'PUBLIC' 
                          ? "bg-green-100 text-green-700" 
                          : "bg-neutral-100 text-neutral-700"
                      )}>
                        {unit.visibility === 'PUBLIC' ? 'Public' : 'Private'}
                      </span>
                    </div>
                    
                    {/* Action Menu */}
                    <div className="absolute top-3 right-3">
                      <div className="relative group">
                        <button className="p-2 bg-white/90 rounded-lg hover:bg-white transition-colors">
                          <MoreHorizontal className="w-4 h-4 text-neutral-600" />
                        </button>
                        
                        {/* Dropdown Menu */}
                        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                          <button
                            onClick={() => router.push(`/units/${unit.id}`)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </button>
                          <button
                            onClick={() => router.push(`/units/${unit.id}/edit`)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => toggleUnitVisibility(unit.id, unit.visibility || 'PRIVATE')}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                          >
                            {unit.visibility === 'PUBLIC' ? (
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
                            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg">
                              <Trash2 className="w-4 h-4" />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Unit Details */}
                  <div className="p-6">
                    <h3 className="font-semibold text-neutral-900 text-lg mb-2">
                      Unit {unit.unitNumber}
                    </h3>
                    
                    <div className="flex items-center gap-1 text-neutral-500 text-sm mb-4">
                      <MapPin className="w-4 h-4" />
                      <span>{unit.property.name}</span>
                    </div>
                    
                    {/* Unit Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      {unit.bedrooms && (
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-neutral-600 text-xs mb-1">
                            <Bed className="w-3 h-3" />
                            <span>Bed</span>
                          </div>
                          <span className="font-semibold text-neutral-900 text-sm">{unit.bedrooms}</span>
                        </div>
                      )}
                      
                      {unit.bathrooms && (
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-neutral-600 text-xs mb-1">
                            <Bath className="w-3 h-3" />
                            <span>Bath</span>
                          </div>
                          <span className="font-semibold text-neutral-900 text-sm">{unit.bathrooms}</span>
                        </div>
                      )}
                      
                      {unit.squareFootage && (
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-neutral-600 text-xs mb-1">
                            <Square className="w-3 h-3" />
                            <span>Sqft</span>
                          </div>
                          <span className="font-semibold text-neutral-900 text-sm">{unit.squareFootage}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Rent and Tenant */}
                    <div className="space-y-2">
                      {unit.rent && (
                        <div className="flex items-center gap-1 text-green-600 font-semibold">
                          <DollarSign className="w-4 h-4" />
                          <span>${unit.rent.toLocaleString()}/month</span>
                        </div>
                      )}
                      
                      {currentTenant && (
                        <div className="flex items-center gap-1 text-neutral-600 text-sm">
                          <Users className="w-4 h-4" />
                          <span>{currentTenant.firstName} {currentTenant.lastName}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Post-Create Action Buttons */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-neutral-100">
                      <button
                        onClick={() => handleCreateLease(unit.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        Create Lease
                      </button>
                      <button
                        onClick={() => handleCreateMaintenance(unit.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-yellow-50 text-yellow-700 text-sm font-medium rounded-lg hover:bg-yellow-100 transition-colors"
                      >
                        <Wrench className="w-4 h-4" />
                        Maintenance
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

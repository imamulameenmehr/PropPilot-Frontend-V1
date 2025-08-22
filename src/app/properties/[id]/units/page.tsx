'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import PropertyNavigation from '@/components/properties/PropertyNavigation';
import { cn } from '@/lib/utils';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { 
  ArrowLeft,
  Plus,
  Home,
  Bed,
  Bath,
  Square,
  DollarSign,
  Users,
  Calendar,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
  Loader2,
  Search,
  Filter
} from 'lucide-react';

interface Unit {
  id: string;
  unitNumber: string;
  rent?: number;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
  description?: string;
  amenities?: string[];
  images?: string[];
  leases?: Lease[];
  createdAt: string;
  updatedAt: string;
}

interface Lease {
  id: string;
  status: 'ACTIVE' | 'EXPIRED' | 'TERMINATED';
  startDate: string;
  endDate: string;
  rentAmount: number;
  tenant?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode?: string;
  units?: Unit[];
}

export default function PropertyUnitsPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.id as string;
  
  const [property, setProperty] = useState<Property | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    if (propertyId) {
      fetchPropertyAndUnits();
    }
  }, [propertyId]);

  const fetchPropertyAndUnits = async () => {
    try {
      setIsLoading(true);
      
      // Fetch property details
      const propertyResponse = await fetchWithAuth(`/api/properties/${propertyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (propertyResponse.ok) {
        const propertyData = await propertyResponse.json();
        setProperty(propertyData.property);
      }

      // Fetch units for this property
      const unitsResponse = await fetchWithAuth(`/api/units/property/${propertyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (unitsResponse.ok) {
        const unitsData = await unitsResponse.json();
        setUnits(unitsData.units || []);
      }
    } catch (error) {
      console.error('Error fetching property and units:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-green-100 text-green-700';
      case 'OCCUPIED':
        return 'bg-blue-100 text-blue-700';
      case 'MAINTENANCE':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-neutral-100 text-neutral-700';
    }
  };

  const getActiveLeaseForUnit = (unit: Unit) => {
    return unit.leases?.find(lease => lease.status === 'ACTIVE');
  };

  const filteredUnits = units.filter(unit => {
    const matchesSearch = unit.unitNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         unit.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || unit.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <DashboardLayout title="Property Units" currentPath="/properties">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-neutral-200 rounded animate-pulse"></div>
            <div className="h-8 bg-neutral-200 rounded w-64 animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-neutral-200 rounded-2xl animate-pulse"></div>
            ))}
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
    <DashboardLayout title={`${property.name} - Units`} currentPath="/properties">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(`/properties/${propertyId}`)}
              className="flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-neutral-600" />
            </button>
            
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900">{property.name} - Units</h1>
              <div className="flex items-center gap-1 text-neutral-500 text-sm mt-1">
                <Home className="w-4 h-4" />
                <span>{property.address}, {property.city}, {property.state}</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => router.push(`/properties/${propertyId}/units/add`)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Unit
          </button>
        </div>

        {/* Navigation Tabs */}
        <PropertyNavigation 
          propertyId={propertyId} 
          currentPage="units" 
          unitsCount={units.length}
        />

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search units..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="">All Status</option>
              <option value="AVAILABLE">Available</option>
              <option value="OCCUPIED">Occupied</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>
        </div>

        {/* Units Grid */}
        {filteredUnits.length === 0 ? (
          <div className="text-center py-12">
            <Home className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">
              {searchQuery || statusFilter ? 'No units found' : 'No units yet'}
            </h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter
                ? 'Try adjusting your search criteria'
                : 'Get started by adding your first unit to this property'
              }
            </p>
            {!searchQuery && !statusFilter && (
              <button
                onClick={() => router.push(`/properties/${propertyId}/units/add`)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Add Your First Unit
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUnits.map((unit) => {
              const activeLease = getActiveLeaseForUnit(unit);
              
              return (
                <div
                  key={unit.id}
                  onClick={() => router.push(`/units/${unit.id}`)}
                  className="bg-white rounded-2xl border border-neutral-200 overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-[1.02] hover:border-blue-300"
                >
                  {/* Unit Image */}
                  <div className="relative h-48 bg-gradient-to-br from-blue-100 to-blue-200">
                    {unit.images && unit.images.length > 0 ? (
                      <img
                        src={unit.images[0]}
                        alt={`Unit ${unit.unitNumber}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Home className="w-16 h-16 text-blue-400" />
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3">
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        getStatusColor(unit.status)
                      )}>
                        {unit.status}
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
                        
                        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/units/${unit.id}`);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/units/${unit.id}/edit`);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </button>
                          <button 
                            onClick={(e) => e.stopPropagation()}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Unit Details */}
                  <div className="p-6">
                    <h3 className="font-semibold text-neutral-900 text-lg mb-2 leading-tight">
                      Unit {unit.unitNumber}
                    </h3>
                    
                    {unit.description && (
                      <p className="text-neutral-600 text-sm mb-4 line-clamp-2">
                        {unit.description}
                      </p>
                    )}
                    
                    {/* Unit Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      {unit.bedrooms !== undefined && (
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                            <Bed className="w-4 h-4" />
                            <span>Beds</span>
                          </div>
                          <span className="font-semibold text-neutral-900">{unit.bedrooms}</span>
                        </div>
                      )}
                      
                      {unit.bathrooms !== undefined && (
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                            <Bath className="w-4 h-4" />
                            <span>Baths</span>
                          </div>
                          <span className="font-semibold text-neutral-900">{unit.bathrooms}</span>
                        </div>
                      )}
                      
                      {unit.squareFootage && (
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                            <Square className="w-4 h-4" />
                            <span>Sq Ft</span>
                          </div>
                          <span className="font-semibold text-neutral-900">{unit.squareFootage.toLocaleString()}</span>
                        </div>
                      )}
                      
                      {unit.rent && (
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 text-neutral-600 text-sm mb-1">
                            <DollarSign className="w-4 h-4" />
                            <span>Rent</span>
                          </div>
                          <span className="font-semibold text-neutral-900">${unit.rent.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Tenant Info */}
                    {activeLease && activeLease.tenant && (
                      <div className="border-t border-neutral-100 pt-4">
                        <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
                          <Users className="w-4 h-4" />
                          <span>Current Tenant</span>
                        </div>
                        <p className="font-medium text-neutral-900">
                          {activeLease.tenant.firstName} {activeLease.tenant.lastName}
                        </p>
                        <p className="text-sm text-neutral-500">{activeLease.tenant.email}</p>
                      </div>
                    )}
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

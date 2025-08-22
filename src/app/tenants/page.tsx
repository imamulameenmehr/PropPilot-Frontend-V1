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
  Users,
  MapPin,
  DollarSign,
  Calendar,
  Phone,
  Mail,
  Home
} from 'lucide-react';

interface Tenant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  backgroundCheckStatus?: string;
  leases?: Lease[];
  createdAt: string;
  status: string;
}

interface Lease {
  id: string;
  status: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  unit: {
    id: string;
    unitNumber: string;
    property: {
      id: string;
      name: string;
      address: string;
    };
  };
}

interface TenantsResponse {
  tenants: Tenant[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function TenantsPage() {
  const router = useRouter();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchTenants();
  }, [pagination.page, statusFilter, searchQuery]);

  const fetchTenants = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });

      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter) params.append('status', statusFilter);

      const response = await fetch(`/api/tenants?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data: TenantsResponse = await response.json();
        setTenants(data.tenants || []);
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0
        }));
      } else {
        console.error('Failed to fetch tenants');
      }
    } catch (error) {
      console.error('Error fetching tenants:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'inactive':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-neutral-600 bg-neutral-100';
    }
  };

  const getActiveLease = (tenant: Tenant) => {
    return tenant.leases?.find(lease => lease.status === 'ACTIVE');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Tenants" currentPath="/tenants">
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
              <div key={i} className="bg-white rounded-2xl border border-neutral-200 p-6 animate-pulse">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-neutral-200 rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-neutral-200 rounded w-24"></div>
                    <div className="h-3 bg-neutral-200 rounded w-32"></div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-3 bg-neutral-200 rounded w-full"></div>
                  <div className="h-3 bg-neutral-200 rounded w-3/4"></div>
                  <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Tenants" currentPath="/tenants">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Tenants</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage your tenant relationships ({pagination.total} total)
            </p>
          </div>
          
          <button
            onClick={() => router.push('/tenants/add')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Tenant
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search tenants..."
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
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Tenants Grid */}
        {tenants.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No tenants found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter
                ? 'Try adjusting your search criteria'
                : 'Add your first tenant to get started'
              }
            </p>
            {!searchQuery && !statusFilter && (
              <button
                onClick={() => router.push('/tenants/add')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Add Your First Tenant
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tenants.map((tenant) => {
              const activeLease = getActiveLease(tenant);
              
              return (
                <div
                  key={tenant.id}
                  className="bg-white rounded-2xl border border-neutral-200 p-6 hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Tenant Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-neutral-900">
                          {tenant.firstName} {tenant.lastName}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn(
                            "px-2 py-1 text-xs font-medium rounded-md",
                            getStatusColor(tenant.status)
                          )}>
                            {tenant.status?.charAt(0).toUpperCase() + tenant.status?.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Menu */}
                    <div className="relative group">
                      <button className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
                        <MoreHorizontal className="w-4 h-4 text-neutral-600" />
                      </button>
                      
                      {/* Dropdown Menu */}
                      <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <button
                          onClick={() => router.push(`/tenants/${tenant.id}`)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                        <button
                          onClick={() => router.push(`/tenants/${tenant.id}/edit`)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg">
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Contact Information */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{tenant.email}</span>
                    </div>
                    
                    {tenant.phone && (
                      <div className="flex items-center gap-2 text-sm text-neutral-600">
                        <Phone className="w-4 h-4" />
                        <span>{tenant.phone}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Current Lease */}
                  {activeLease ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Home className="w-4 h-4 text-green-600" />
                        <span className="font-medium text-green-900 text-sm">Current Lease</span>
                      </div>
                      
                      <div className="space-y-1 text-sm text-green-800">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{activeLease.unit.property.name} - Unit {activeLease.unit.unitNumber}</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          <span>${activeLease.rentAmount.toLocaleString()}/month</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(activeLease.startDate)} - {formatDate(activeLease.endDate)}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3">
                      <div className="text-center text-neutral-600 text-sm">
                        No active lease
                      </div>
                    </div>
                  )}
                  
                  {/* Background Check Status */}
                  {tenant.backgroundCheckStatus && (
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="text-neutral-600">Background Check:</span>
                      <span className={cn(
                        "font-medium",
                        tenant.backgroundCheckStatus === 'APPROVED' ? "text-green-600" :
                        tenant.backgroundCheckStatus === 'PENDING' ? "text-yellow-600" :
                        "text-red-600"
                      )}>
                        {tenant.backgroundCheckStatus}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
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

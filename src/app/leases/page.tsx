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
  FileText,
  MapPin,
  DollarSign,
  Calendar,
  Users,
  AlertCircle,
  CheckCircle,
  Clock,
  Home
} from 'lucide-react';

interface Lease {
  id: string;
  status: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  securityDeposit?: number;
  leaseTerms?: string;
  signedAt?: string;
  tenant: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  unit: {
    id: string;
    unitNumber: string;
    property: {
      id: string;
      name: string;
      address: string;
      city: string;
      state: string;
    };
  };
  payments?: Payment[];
  documents?: any[];
  createdAt: string;
}

interface Payment {
  id: string;
  amount: number;
  status: string;
  dueDate: string;
  paidAt?: string;
}

interface LeasesResponse {
  leases: Lease[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function LeasesPage() {
  const router = useRouter();
  const [leases, setLeases] = useState<Lease[]>([]);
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
    fetchLeases();
  }, [pagination.page, statusFilter, searchQuery]);

  const fetchLeases = async () => {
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

      const response = await fetch(`/api/leases?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data: LeasesResponse = await response.json();
        setLeases(data.leases || []);
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0
        }));
      } else {
        console.error('Failed to fetch leases');
      }
    } catch (error) {
      console.error('Error fetching leases:', error);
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
      case 'expired':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'terminated':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-neutral-600 bg-neutral-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return <CheckCircle className="w-4 h-4" />;
      case 'expired':
        return <AlertCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getDaysUntilExpiry = (endDate: string) => {
    const today = new Date();
    const expiry = new Date(endDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getPendingPayments = (lease: Lease) => {
    return lease.payments?.filter(payment => payment.status === 'PENDING').length || 0;
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Leases" currentPath="/leases">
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
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-4 bg-neutral-200 rounded w-20"></div>
                    <div className="h-6 bg-neutral-200 rounded w-16"></div>
                  </div>
                  <div className="h-6 bg-neutral-200 rounded w-3/4"></div>
                  <div className="h-4 bg-neutral-200 rounded w-full"></div>
                  <div className="h-4 bg-neutral-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Leases" currentPath="/leases">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Leases</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage rental agreements and contracts ({pagination.total} total)
            </p>
          </div>
          
          <button
            onClick={() => router.push('/leases/add')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Lease
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search leases..."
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
            <option value="pending">Pending</option>
            <option value="expired">Expired</option>
            <option value="terminated">Terminated</option>
          </select>
        </div>

        {/* Leases Grid */}
        {leases.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No leases found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter
                ? 'Try adjusting your search criteria'
                : 'Create your first lease agreement to get started'
              }
            </p>
            {!searchQuery && !statusFilter && (
              <button
                onClick={() => router.push('/leases/add')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Create Your First Lease
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leases.map((lease) => {
              const daysUntilExpiry = getDaysUntilExpiry(lease.endDate);
              const pendingPayments = getPendingPayments(lease);
              const isExpiringSoon = daysUntilExpiry <= 30 && daysUntilExpiry > 0;
              
              return (
                <div
                  key={lease.id}
                  className="bg-white rounded-2xl border border-neutral-200 p-6 hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Lease Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md",
                        getStatusColor(lease.status)
                      )}>
                        {getStatusIcon(lease.status)}
                        <span>{lease.status?.charAt(0).toUpperCase() + lease.status?.slice(1)}</span>
                      </div>
                      
                      {isExpiringSoon && (
                        <div className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-orange-600 bg-orange-100 rounded-md">
                          <AlertCircle className="w-3 h-3" />
                          <span>Expiring Soon</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Action Menu */}
                    <div className="relative group">
                      <button className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
                        <MoreHorizontal className="w-4 h-4 text-neutral-600" />
                      </button>
                      
                      {/* Dropdown Menu */}
                      <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <button
                          onClick={() => router.push(`/leases/${lease.id}`)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                        <button
                          onClick={() => router.push(`/leases/${lease.id}/edit`)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg">
                          <Trash2 className="w-4 h-4" />
                          Terminate
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Tenant Information */}
                  <div className="mb-4">
                    <h3 className="font-semibold text-neutral-900 text-lg mb-2">
                      {lease.tenant.firstName} {lease.tenant.lastName}
                    </h3>
                    
                    <div className="flex items-center gap-1 text-neutral-500 text-sm mb-2">
                      <Users className="w-4 h-4" />
                      <span>{lease.tenant.email}</span>
                    </div>
                  </div>
                  
                  {/* Property & Unit */}
                  <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Home className="w-4 h-4 text-neutral-600" />
                      <span className="font-medium text-neutral-900 text-sm">Property & Unit</span>
                    </div>
                    
                    <div className="space-y-1 text-sm text-neutral-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{lease.unit.property.name} - Unit {lease.unit.unitNumber}</span>
                      </div>
                      
                      <div className="text-xs text-neutral-500">
                        {lease.unit.property.address}, {lease.unit.property.city}, {lease.unit.property.state}
                      </div>
                    </div>
                  </div>
                  
                  {/* Financial Information */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-600 text-sm">Monthly Rent:</span>
                      <span className="font-semibold text-green-600">${lease.rentAmount.toLocaleString()}</span>
                    </div>
                    
                    {lease.securityDeposit && (
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-600 text-sm">Security Deposit:</span>
                        <span className="font-medium text-neutral-900">${lease.securityDeposit.toLocaleString()}</span>
                      </div>
                    )}
                    
                    {pendingPayments > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-600 text-sm">Pending Payments:</span>
                        <span className="font-medium text-red-600">{pendingPayments}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Lease Period */}
                  <div className="pt-3 border-t border-neutral-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-neutral-600" />
                      <span className="font-medium text-neutral-900 text-sm">Lease Period</span>
                    </div>
                    
                    <div className="space-y-1 text-sm text-neutral-600">
                      <div>Start: {formatDate(lease.startDate)}</div>
                      <div>End: {formatDate(lease.endDate)}</div>
                      
                      {lease.status === 'ACTIVE' && (
                        <div className={cn(
                          "text-xs font-medium",
                          daysUntilExpiry <= 0 ? "text-red-600" :
                          daysUntilExpiry <= 30 ? "text-orange-600" :
                          "text-green-600"
                        )}>
                          {daysUntilExpiry <= 0 
                            ? `Expired ${Math.abs(daysUntilExpiry)} days ago`
                            : `${daysUntilExpiry} days remaining`
                          }
                        </div>
                      )}
                    </div>
                  </div>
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

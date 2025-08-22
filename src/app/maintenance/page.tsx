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
  Wrench,
  MapPin,
  DollarSign,
  Calendar,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Home,
  Star,
  User,
  AlertCircle
} from 'lucide-react';

interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  requestedAt: string;
  scheduledAt?: string;
  completedAt?: string;
  estimatedCost?: number;
  actualCost?: number;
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
  tenant?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  assignedVendor?: {
    id: string;
    name: string;
    companyName?: string;
    phone?: string;
    email: string;
  };
  photos?: string[];
  notes?: string;
  rating?: number;
}

interface MaintenanceResponse {
  maintenanceRequests: MaintenanceRequest[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function MaintenancePage() {
  const router = useRouter();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchMaintenanceRequests();
  }, [pagination.page, statusFilter, priorityFilter, searchQuery]);

  const fetchMaintenanceRequests = async () => {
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
      if (priorityFilter) params.append('priority', priorityFilter);

      const response = await fetch(`/api/maintenance?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data: MaintenanceResponse = await response.json();
        setRequests(data.maintenanceRequests || []);
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0
        }));
      } else {
        console.error('Failed to fetch maintenance requests');
      }
    } catch (error) {
      console.error('Error fetching maintenance requests:', error);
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
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'in_progress':
        return 'text-blue-600 bg-blue-100';
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-neutral-600 bg-neutral-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-neutral-600 bg-neutral-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'in_progress':
        return <Wrench className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Wrench className="w-4 h-4" />;
    }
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
      <DashboardLayout title="Maintenance" currentPath="/maintenance">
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
    <DashboardLayout title="Maintenance" currentPath="/maintenance">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Maintenance Requests</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage property maintenance and repairs ({pagination.total} total)
            </p>
          </div>
          
          <button
            onClick={() => router.push('/maintenance/add')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Request
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search maintenance requests..."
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
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Maintenance Requests Grid */}
        {requests.length === 0 ? (
          <div className="text-center py-12">
            <Wrench className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No maintenance requests found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter || priorityFilter
                ? 'Try adjusting your search criteria'
                : 'Create your first maintenance request to get started'
              }
            </p>
            {!searchQuery && !statusFilter && !priorityFilter && (
              <button
                onClick={() => router.push('/maintenance/add')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Create Your First Request
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map((request) => {
              return (
                <div
                  key={request.id}
                  className="bg-white rounded-2xl border border-neutral-200 p-6 hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Request Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className={cn(
                        "flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md",
                        getStatusColor(request.status)
                      )}>
                        {getStatusIcon(request.status)}
                        <span>{request.status?.replace('_', ' ').charAt(0).toUpperCase() + request.status?.replace('_', ' ').slice(1)}</span>
                      </div>
                      
                      <div className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        getPriorityColor(request.priority)
                      )}>
                        {request.priority?.charAt(0).toUpperCase() + request.priority?.slice(1)} Priority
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
                          onClick={() => router.push(`/maintenance/${request.id}`)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                        <button
                          onClick={() => router.push(`/maintenance/${request.id}/edit`)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg">
                          <Trash2 className="w-4 h-4" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Request Title & Category */}
                  <div className="mb-4">
                    <h3 className="font-semibold text-neutral-900 text-lg mb-1">
                      {request.title}
                    </h3>
                    <p className="text-sm text-neutral-600 mb-2">
                      Category: {request.category || 'General'}
                    </p>
                    <p className="text-sm text-neutral-600 line-clamp-2">
                      {request.description}
                    </p>
                  </div>
                  
                  {/* Property & Unit */}
                  <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Home className="w-4 h-4 text-neutral-600" />
                      <span className="font-medium text-neutral-900 text-sm">Location</span>
                    </div>
                    
                    <div className="space-y-1 text-sm text-neutral-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{request.unit.property.name} - Unit {request.unit.unitNumber}</span>
                      </div>
                      
                      <div className="text-xs text-neutral-500">
                        {request.unit.property.address}, {request.unit.property.city}
                      </div>
                    </div>
                  </div>
                  
                  {/* Tenant Information */}
                  {request.tenant && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Users className="w-4 h-4 text-neutral-600" />
                        <span className="font-medium text-neutral-900 text-sm">Requested by</span>
                      </div>
                      <div className="text-sm text-neutral-600">
                        {request.tenant.firstName} {request.tenant.lastName}
                      </div>
                    </div>
                  )}
                  
                  {/* Assigned Vendor */}
                  {request.assignedVendor && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <User className="w-4 h-4 text-neutral-600" />
                        <span className="font-medium text-neutral-900 text-sm">Assigned to</span>
                      </div>
                      <div className="text-sm text-neutral-600">
                        {request.assignedVendor.name}
                        {request.assignedVendor.companyName && (
                          <span className="text-xs text-neutral-500 block">
                            {request.assignedVendor.companyName}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Cost Information */}
                  {(request.estimatedCost || request.actualCost) && (
                    <div className="space-y-1 mb-4">
                      {request.estimatedCost && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-neutral-600">Estimated Cost:</span>
                          <span className="font-medium text-neutral-900">${request.estimatedCost.toLocaleString()}</span>
                        </div>
                      )}
                      
                      {request.actualCost && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-neutral-600">Actual Cost:</span>
                          <span className="font-semibold text-green-600">${request.actualCost.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Request Dates */}
                  <div className="pt-3 border-t border-neutral-200">
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-600">Requested:</span>
                        <span className="text-neutral-900">{formatDate(request.requestedAt)}</span>
                      </div>
                      
                      {request.scheduledAt && (
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-600">Scheduled:</span>
                          <span className="text-neutral-900">{formatDate(request.scheduledAt)}</span>
                        </div>
                      )}
                      
                      {request.completedAt && (
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-600">Completed:</span>
                          <span className="text-green-600">{formatDate(request.completedAt)}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Rating for completed requests */}
                    {request.rating && request.status === 'completed' && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-neutral-600 text-sm">Rating:</span>
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "w-4 h-4",
                                i < request.rating! ? "text-yellow-400 fill-current" : "text-neutral-300"
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    )}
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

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
  DollarSign,
  MapPin,
  Calendar,
  Users,
  AlertCircle,
  CheckCircle,
  Clock,
  Home,
  Download,
  CreditCard
} from 'lucide-react';

interface Payment {
  id: string;
  amount: number;
  status: string;
  paymentMethod?: string;
  transactionId?: string;
  dueDate: string;
  paidAt?: string;
  lateFee?: number;
  description?: string;
  lease: {
    id: string;
    tenant: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    unit: {
      id: string;
      unitNumber: string;
      property: {
        id: string;
        name: string;
        address: string;
      };
    };
  };
  createdAt: string;
}

interface PaymentsResponse {
  payments: Payment[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>([]);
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
    fetchPayments();
  }, [pagination.page, statusFilter, searchQuery]);

  const fetchPayments = async () => {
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

      const response = await fetch(`/api/payments?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data: PaymentsResponse = await response.json();
        setPayments(data.payments || []);
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0
        }));
      } else {
        console.error('Failed to fetch payments');
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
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
      case 'completed':
      case 'paid':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'overdue':
        return 'text-red-600 bg-red-100';
      case 'cancelled':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-neutral-600 bg-neutral-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'paid':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'overdue':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'completed' || status === 'paid') return false;
    return new Date(dueDate) < new Date();
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Payments" currentPath="/payments">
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
    <DashboardLayout title="Payments" currentPath="/payments">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Payments</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Track rent payments and financial transactions ({pagination.total} total)
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/payments/export')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            
            <button
              onClick={() => router.push('/payments/add')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Record Payment
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search payments..."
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
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Payments Grid */}
        {payments.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No payments found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter
                ? 'Try adjusting your search criteria'
                : 'Rent payments will appear here as they are processed'
              }
            </p>
            {!searchQuery && !statusFilter && (
              <button
                onClick={() => router.push('/payments/add')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Record First Payment
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {payments.map((payment) => {
              const overdue = isOverdue(payment.dueDate, payment.status);
              const totalAmount = payment.amount + (payment.lateFee || 0);
              
              return (
                <div
                  key={payment.id}
                  className="bg-white rounded-2xl border border-neutral-200 p-6 hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Payment Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md",
                        overdue ? "text-red-600 bg-red-100" : getStatusColor(payment.status)
                      )}>
                        {getStatusIcon(payment.status)}
                        <span>{overdue ? 'Overdue' : payment.status?.charAt(0).toUpperCase() + payment.status?.slice(1)}</span>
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
                          onClick={() => router.push(`/payments/${payment.id}`)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                        <button
                          onClick={() => router.push(`/payments/${payment.id}/edit`)}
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
                  
                  {/* Payment Amount */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <span className="text-2xl font-bold text-neutral-900">
                        ${payment.amount.toLocaleString()}
                      </span>
                    </div>
                    
                    {payment.lateFee && payment.lateFee > 0 && (
                      <div className="text-sm text-red-600">
                        Late Fee: ${payment.lateFee.toLocaleString()}
                      </div>
                    )}
                    
                    {payment.description && (
                      <p className="text-sm text-neutral-600 mt-2">{payment.description}</p>
                    )}
                  </div>
                  
                  {/* Tenant Information */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="w-4 h-4 text-neutral-600" />
                      <span className="font-medium text-neutral-900 text-sm">Tenant</span>
                    </div>
                    
                    <div className="text-sm text-neutral-600">
                      {payment.lease.tenant.firstName} {payment.lease.tenant.lastName}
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
                        <span className="truncate">{payment.lease.unit.property.name} - Unit {payment.lease.unit.unitNumber}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Payment Method */}
                  {payment.paymentMethod && (
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-neutral-600">Payment Method:</span>
                      <div className="flex items-center gap-1">
                        <CreditCard className="w-3 h-3" />
                        <span className="font-medium text-neutral-900">{payment.paymentMethod}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Transaction ID */}
                  {payment.transactionId && (
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-neutral-600">Transaction ID:</span>
                      <span className="font-mono text-xs text-neutral-900">{payment.transactionId}</span>
                    </div>
                  )}
                  
                  {/* Payment Dates */}
                  <div className="pt-3 border-t border-neutral-200">
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-600">Due Date:</span>
                        <span className={cn(
                          "font-medium",
                          overdue ? "text-red-600" : "text-neutral-900"
                        )}>
                          {formatDate(payment.dueDate)}
                        </span>
                      </div>
                      
                      {payment.paidAt && (
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-600">Paid On:</span>
                          <span className="text-green-600">{formatDate(payment.paidAt)}</span>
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

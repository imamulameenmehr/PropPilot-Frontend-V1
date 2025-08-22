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
  File,
  FileText,
  Image,
  Download,
  Upload,
  Calendar,
  User,
  Building,
  FolderOpen,
  Paperclip,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

interface Document {
  id: string;
  fileName: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  documentType: string;
  title?: string;
  description?: string;
  category: string;
  tags?: string[];
  uploadedAt: string;
  uploadedBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  property?: {
    id: string;
    name: string;
  };
  unit?: {
    id: string;
    unitNumber: string;
  };
  tenant?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  lease?: {
    id: string;
  };
  aiAnalysis?: {
    extractedText?: string;
    summary?: string;
    keyPoints?: string[];
    confidence?: number;
  };
  status: string;
}

interface DocumentsResponse {
  documents: Document[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const documentCategories = [
  'Lease Agreement',
  'Property Deed',
  'Insurance',
  'Maintenance',
  'Financial',
  'Legal',
  'Inspection',
  'Tenant Application',
  'Other'
];

export default function DocumentsPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchDocuments();
  }, [pagination.page, categoryFilter, statusFilter, searchQuery]);

  const fetchDocuments = async () => {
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
      if (categoryFilter) params.append('category', categoryFilter);
      if (statusFilter) params.append('status', statusFilter);

      const response = await fetch(`/api/documents?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data: DocumentsResponse = await response.json();
        setDocuments(data.documents || []);
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0
        }));
      } else {
        console.error('Failed to fetch documents');
        // Show mock data for demo
        setDocuments(generateMockDocuments());
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      // Show mock data for demo
      setDocuments(generateMockDocuments());
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockDocuments = (): Document[] => {
    return [
      {
        id: '1',
        fileName: 'lease_agreement_unit_1a.pdf',
        originalName: 'Lease Agreement Unit 1A.pdf',
        fileType: 'application/pdf',
        fileSize: 2048576,
        fileUrl: '/documents/lease_agreement_unit_1a.pdf',
        documentType: 'pdf',
        title: 'Lease Agreement - Unit 1A',
        description: 'One-year lease agreement for John Doe',
        category: 'Lease Agreement',
        tags: ['lease', 'contract', 'unit-1a'],
        uploadedAt: '2024-12-15T10:30:00Z',
        uploadedBy: { id: '1', firstName: 'Property', lastName: 'Manager' },
        property: { id: '1', name: 'Sunset Apartments' },
        unit: { id: '1', unitNumber: '1A' },
        tenant: { id: '1', firstName: 'John', lastName: 'Doe' },
        status: 'active'
      },
      {
        id: '2',
        fileName: 'property_insurance_2024.pdf',
        originalName: 'Property Insurance Policy 2024.pdf',
        fileType: 'application/pdf',
        fileSize: 1572864,
        fileUrl: '/documents/property_insurance_2024.pdf',
        documentType: 'pdf',
        title: 'Property Insurance Policy 2024',
        description: 'Annual property insurance coverage',
        category: 'Insurance',
        tags: ['insurance', 'policy', '2024'],
        uploadedAt: '2024-12-10T14:20:00Z',
        uploadedBy: { id: '1', firstName: 'Property', lastName: 'Manager' },
        property: { id: '1', name: 'Sunset Apartments' },
        status: 'active'
      }
    ];
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    try {
      setIsUploading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', 'Other');
        formData.append('title', file.name);

        const response = await fetch('/api/documents', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        if (!response.ok) {
          console.error('Failed to upload file:', file.name);
        }
      }

      // Refresh documents list
      await fetchDocuments();
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setIsUploading(false);
      // Clear the input
      event.target.value = '';
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <Image className="w-5 h-5" />;
    } else if (fileType === 'application/pdf') {
      return <FileText className="w-5 h-5" />;
    } else {
      return <File className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'expired':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'archived':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-neutral-600 bg-neutral-100';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
      <DashboardLayout title="Documents" currentPath="/documents">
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
            <div className="h-10 bg-neutral-200 rounded w-24 animate-pulse"></div>
          </div>

          {/* Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-neutral-200 p-6 animate-pulse">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-neutral-200 rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                      <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                    </div>
                  </div>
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
    <DashboardLayout title="Documents" currentPath="/documents">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Documents</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage property documents and files ({pagination.total} total)
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50 transition-colors cursor-pointer">
              <Upload className="w-4 h-4" />
              {isUploading ? 'Uploading...' : 'Upload Files'}
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isUploading}
              />
            </label>
            
            <button
              onClick={() => router.push('/documents/add')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Document
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-white border border-neutral-200 rounded-lg text-sm placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {documentCategories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="pending">Pending</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {/* Documents Grid */}
        {documents.length === 0 ? (
          <div className="text-center py-12">
            <FolderOpen className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No documents found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || categoryFilter || statusFilter
                ? 'Try adjusting your search criteria'
                : 'Upload your first document to get started'
              }
            </p>
            {!searchQuery && !categoryFilter && !statusFilter && (
              <label className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer">
                <Upload className="w-4 h-4" />
                Upload Your First Document
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((document) => {
              return (
                <div
                  key={document.id}
                  className="bg-white rounded-2xl border border-neutral-200 p-6 hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Document Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100">
                        {getFileIcon(document.fileType)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-neutral-900 text-sm truncate">
                          {document.title || document.originalName}
                        </h3>
                        <p className="text-xs text-neutral-500 truncate">
                          {document.originalName}
                        </p>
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
                          onClick={() => window.open(document.fileUrl, '_blank')}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() => {
                            const link = window.document.createElement('a');
                            link.href = document.fileUrl;
                            link.download = document.originalName;
                            link.click();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                        <button
                          onClick={() => router.push(`/documents/${document.id}/edit`)}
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
                  
                  {/* Document Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-600">Category:</span>
                      <span className="font-medium text-neutral-900">{document.category}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-600">Size:</span>
                      <span className="text-neutral-900">{formatFileSize(document.fileSize)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-600">Status:</span>
                      <span className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        getStatusColor(document.status)
                      )}>
                        {document.status?.charAt(0).toUpperCase() + document.status?.slice(1)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Associated Property/Unit */}
                  {(document.property || document.unit || document.tenant) && (
                    <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Building className="w-4 h-4 text-neutral-600" />
                        <span className="font-medium text-neutral-900 text-sm">Associated With</span>
                      </div>
                      
                      <div className="space-y-1 text-sm text-neutral-600">
                        {document.property && (
                          <div>{document.property.name}</div>
                        )}
                        {document.unit && (
                          <div>Unit {document.unit.unitNumber}</div>
                        )}
                        {document.tenant && (
                          <div>{document.tenant.firstName} {document.tenant.lastName}</div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Description */}
                  {document.description && (
                    <p className="text-sm text-neutral-600 mb-4 line-clamp-2">
                      {document.description}
                    </p>
                  )}
                  
                  {/* Tags */}
                  {document.tags && document.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {document.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                      {document.tags.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-neutral-100 text-neutral-600 rounded-md">
                          +{document.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                  
                  {/* Upload Info */}
                  <div className="pt-3 border-t border-neutral-200">
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Calendar className="w-4 h-4" />
                      <span>Uploaded {formatDate(document.uploadedAt)}</span>
                    </div>
                    
                    {document.uploadedBy && (
                      <div className="flex items-center gap-2 text-sm text-neutral-600 mt-1">
                        <User className="w-4 h-4" />
                        <span>by {document.uploadedBy.firstName} {document.uploadedBy.lastName}</span>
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

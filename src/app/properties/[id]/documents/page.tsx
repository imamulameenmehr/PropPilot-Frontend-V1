'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import PropertyNavigation from '@/components/properties/PropertyNavigation';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  ArrowLeft,
  Plus,
  Home,
  FileText,
  Download,
  Eye,
  Trash2,
  Upload,
  Search,
  Filter,
  Calendar,
  User,
  MoreHorizontal,
  Loader2,
  File,
  Image as ImageIcon,
  FileVideo,
  FileAudio
} from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedBy: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  uploadedAt: string;
  category: 'LEASE' | 'MAINTENANCE' | 'INSPECTION' | 'INSURANCE' | 'OTHER';
  description?: string;
  tags?: string[];
}

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
}

export default function PropertyDocumentsPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const propertyId = params.id as string;
  
  const [property, setProperty] = useState<Property | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (propertyId) {
      fetchPropertyAndDocuments();
    }
  }, [propertyId]);

  const fetchPropertyAndDocuments = async () => {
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

      // Fetch documents for this property
      const documentsResponse = await fetchWithAuth(`/api/documents?propertyId=${propertyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (documentsResponse.ok) {
        const documentsData = await documentsResponse.json();
        setDocuments(documentsData.documents || []);
      }
    } catch (error) {
      console.error('Error fetching property and documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (files: FileList) => {
    if (!files.length) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('files', file);
      });
      formData.append('propertyId', propertyId);
      formData.append('category', 'OTHER');

      const response = await fetchWithAuth('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: 'Success! 📄',
          description: `${files.length} document(s) uploaded successfully`,
          variant: 'default',
        });
        
        // Refresh documents list
        fetchPropertyAndDocuments();
      } else {
        const errorData = await response.json();
        toast({
          title: 'Upload Failed',
          description: errorData.error || 'Failed to upload documents',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error uploading documents:', error);
      toast({
        title: 'Upload Failed',
        description: 'Failed to upload documents. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const response = await fetchWithAuth(`/api/documents/${documentId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        toast({
          title: 'Document Deleted',
          description: 'Document has been deleted successfully',
          variant: 'default',
        });
        
        // Remove from local state
        setDocuments(prev => prev.filter(doc => doc.id !== documentId));
      } else {
        toast({
          title: 'Delete Failed',
          description: 'Failed to delete document',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete document. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
    if (type.startsWith('video/')) return <FileVideo className="w-5 h-5" />;
    if (type.startsWith('audio/')) return <FileAudio className="w-5 h-5" />;
    return <File className="w-5 h-5" />;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'LEASE':
        return 'bg-blue-100 text-blue-700';
      case 'MAINTENANCE':
        return 'bg-yellow-100 text-yellow-700';
      case 'INSPECTION':
        return 'bg-green-100 text-green-700';
      case 'INSURANCE':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-neutral-100 text-neutral-700';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !categoryFilter || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return (
      <DashboardLayout title="Property Documents" currentPath="/properties">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-neutral-200 rounded animate-pulse"></div>
            <div className="h-8 bg-neutral-200 rounded w-64 animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-neutral-200 rounded-2xl animate-pulse"></div>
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
    <DashboardLayout title={`${property.name} - Documents`} currentPath="/properties">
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
              <h1 className="text-2xl font-semibold text-neutral-900">{property.name} - Documents</h1>
              <div className="flex items-center gap-1 text-neutral-500 text-sm mt-1">
                <FileText className="w-4 h-4" />
                <span>{property.address}, {property.city}, {property.state}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* File Upload */}
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.mp4,.mov,.avi"
              onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className={cn(
                "flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer",
                isUploading && "opacity-50 cursor-not-allowed"
              )}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload Documents
                </>
              )}
            </label>
          </div>
        </div>

        {/* Navigation Tabs */}
        <PropertyNavigation 
          propertyId={propertyId} 
          currentPage="documents" 
          unitsCount={0}
        />

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="">All Categories</option>
              <option value="LEASE">Lease Documents</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="INSPECTION">Inspection</option>
              <option value="INSURANCE">Insurance</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>

        {/* Documents Grid */}
        {filteredDocuments.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">
              {searchQuery || categoryFilter ? 'No documents found' : 'No documents yet'}
            </h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || categoryFilter
                ? 'Try adjusting your search criteria'
                : 'Upload your first document to get started'
              }
            </p>
            {!searchQuery && !categoryFilter && (
              <label
                htmlFor="file-upload"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Upload Your First Document
              </label>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocuments.map((document) => (
              <div
                key={document.id}
                className="bg-white rounded-2xl border border-neutral-200 overflow-hidden hover:shadow-lg transition-shadow duration-200"
              >
                {/* Document Header */}
                <div className="p-4 border-b border-neutral-100">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                        {getFileIcon(document.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-neutral-900 truncate">
                          {document.name}
                        </h3>
                        <p className="text-sm text-neutral-500">
                          {formatFileSize(document.size)}
                        </p>
                      </div>
                    </div>
                    
                    {/* Action Menu */}
                    <div className="relative group">
                      <button className="p-1 rounded-lg hover:bg-neutral-100 transition-colors">
                        <MoreHorizontal className="w-4 h-4 text-neutral-600" />
                      </button>
                      
                      <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <a
                          href={document.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </a>
                        <a
                          href={document.url}
                          download={document.name}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </a>
                        <button
                          onClick={() => handleDeleteDocument(document.id)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Document Details */}
                <div className="p-4 space-y-3">
                  {/* Category Badge */}
                  <div className="flex items-center justify-between">
                    <span className={cn(
                      "px-2 py-1 text-xs font-medium rounded-md",
                      getCategoryColor(document.category)
                    )}>
                      {document.category}
                    </span>
                  </div>
                  
                  {/* Description */}
                  {document.description && (
                    <p className="text-sm text-neutral-600 line-clamp-2">
                      {document.description}
                    </p>
                  )}
                  
                  {/* Upload Info */}
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span>
                        {document.uploadedBy.firstName} {document.uploadedBy.lastName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {new Date(document.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  {/* Tags */}
                  {document.tags && document.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {document.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                      {document.tags.length > 3 && (
                        <span className="px-2 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-md">
                          +{document.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

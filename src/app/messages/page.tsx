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
  Reply,
  Trash2,
  MessageCircle,
  Send,
  Users,
  Calendar,
  Building,
  CheckCircle,
  Clock,
  AlertCircle,
  Star,
  Paperclip
} from 'lucide-react';

interface Message {
  id: string;
  subject: string;
  content: string;
  messageType: string;
  priority: string;
  status: string;
  createdAt: string;
  readAt?: string;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
  recipient: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
  property?: {
    id: string;
    name: string;
  };
  unit?: {
    id: string;
    unitNumber: string;
  };
  attachments?: Array<{
    id: string;
    fileName: string;
    fileUrl: string;
  }>;
  replies?: Message[];
}

interface MessagesResponse {
  messages: Message[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function MessagesPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    // Generate mock data for demo
    generateMockMessages();
  }, [pagination.page, statusFilter, priorityFilter, searchQuery]);

  const generateMockMessages = () => {
    const mockMessages: Message[] = [
      {
        id: '1',
        subject: 'Maintenance Request - Leaky Faucet',
        content: 'Hi, I have a leaky faucet in my kitchen that needs to be fixed. Water is dripping constantly and it\'s getting worse.',
        messageType: 'maintenance',
        priority: 'medium',
        status: 'unread',
        createdAt: '2024-12-18T10:30:00Z',
        sender: {
          id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@email.com',
          role: 'TENANT'
        },
        recipient: {
          id: '2',
          firstName: 'Property',
          lastName: 'Manager',
          email: 'manager@property.com',
          role: 'OWNER'
        },
        property: { id: '1', name: 'Sunset Apartments' },
        unit: { id: '1', unitNumber: '1A' }
      },
      {
        id: '2',
        subject: 'Rent Payment Confirmation',
        content: 'This is to confirm that your rent payment for December has been received successfully. Thank you!',
        messageType: 'payment',
        priority: 'low',
        status: 'read',
        createdAt: '2024-12-15T14:20:00Z',
        readAt: '2024-12-15T15:30:00Z',
        sender: {
          id: '2',
          firstName: 'Property',
          lastName: 'Manager',
          email: 'manager@property.com',
          role: 'OWNER'
        },
        recipient: {
          id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@email.com',
          role: 'TENANT'
        },
        property: { id: '1', name: 'Sunset Apartments' },
        unit: { id: '1', unitNumber: '1A' }
      },
      {
        id: '3',
        subject: 'Lease Renewal Notice',
        content: 'Your lease is expiring in 60 days. Please let us know if you would like to renew. We can discuss new terms if needed.',
        messageType: 'lease',
        priority: 'high',
        status: 'unread',
        createdAt: '2024-12-12T09:15:00Z',
        sender: {
          id: '2',
          firstName: 'Property',
          lastName: 'Manager',
          email: 'manager@property.com',
          role: 'OWNER'
        },
        recipient: {
          id: '3',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@email.com',
          role: 'TENANT'
        },
        property: { id: '1', name: 'Sunset Apartments' },
        unit: { id: '2', unitNumber: '2B' }
      }
    ];

    setMessages(mockMessages);
    setPagination(prev => ({ ...prev, total: mockMessages.length, pages: 1 }));
    setIsLoading(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'read':
        return 'text-green-600 bg-green-100';
      case 'unread':
        return 'text-blue-600 bg-blue-100';
      case 'replied':
        return 'text-purple-600 bg-purple-100';
      case 'archived':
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

  const getMessageTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'maintenance':
        return <AlertCircle className="w-4 h-4" />;
      case 'payment':
        return <CheckCircle className="w-4 h-4" />;
      case 'lease':
        return <Users className="w-4 h-4" />;
      default:
        return <MessageCircle className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleReply = (message: Message) => {
    setSelectedMessage(message);
    setReplyText('');
  };

  const sendReply = () => {
    if (!replyText.trim() || !selectedMessage) return;
    
    // Here you would typically send the reply to the backend
    console.log('Sending reply:', replyText);
    
    // Close the reply modal
    setSelectedMessage(null);
    setReplyText('');
  };

  const markAsRead = (messageId: string) => {
    setMessages(prev => 
      prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, status: 'read', readAt: new Date().toISOString() }
          : msg
      )
    );
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Messages" currentPath="/messages">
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

          {/* Messages Skeleton */}
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-neutral-200 p-6 animate-pulse">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-4 bg-neutral-200 rounded w-48"></div>
                    <div className="h-6 bg-neutral-200 rounded w-16"></div>
                  </div>
                  <div className="h-4 bg-neutral-200 rounded w-full"></div>
                  <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Messages" currentPath="/messages">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Messages</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Communicate with tenants and manage property-related conversations
            </p>
          </div>
          
          <button
            onClick={() => router.push('/messages/compose')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Compose Message
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search messages..."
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
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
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

        {/* Messages List */}
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No messages found</h3>
            <p className="text-neutral-500 mb-6">
              {searchQuery || statusFilter || priorityFilter
                ? 'Try adjusting your search criteria'
                : 'Your conversations with tenants will appear here'
              }
            </p>
            {!searchQuery && !statusFilter && !priorityFilter && (
              <button
                onClick={() => router.push('/messages/compose')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Send Your First Message
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              return (
                <div
                  key={message.id}
                  className={cn(
                    "bg-white rounded-2xl border p-6 hover:shadow-lg transition-shadow duration-200",
                    message.status === 'unread' ? "border-blue-200 bg-blue-50/30" : "border-neutral-200"
                  )}
                >
                  {/* Message Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100">
                        {getMessageTypeIcon(message.messageType)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-neutral-900 truncate">
                          {message.subject}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-neutral-600">
                            From: {message.sender.firstName} {message.sender.lastName}
                          </span>
                          <span className="text-xs text-neutral-400">•</span>
                          <span className="text-sm text-neutral-600">
                            {message.sender.role}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        getPriorityColor(message.priority)
                      )}>
                        {message.priority?.charAt(0).toUpperCase() + message.priority?.slice(1)}
                      </div>
                      
                      <div className={cn(
                        "px-2 py-1 text-xs font-medium rounded-md",
                        getStatusColor(message.status)
                      )}>
                        {message.status?.charAt(0).toUpperCase() + message.status?.slice(1)}
                      </div>
                      
                      {/* Action Menu */}
                      <div className="relative group">
                        <button className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
                          <MoreHorizontal className="w-4 h-4 text-neutral-600" />
                        </button>
                        
                        {/* Dropdown Menu */}
                        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                          {message.status === 'unread' && (
                            <button
                              onClick={() => markAsRead(message.id)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Mark as Read
                            </button>
                          )}
                          <button
                            onClick={() => handleReply(message)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                          >
                            <Reply className="w-4 h-4" />
                            Reply
                          </button>
                          <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg">
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Message Content */}
                  <div className="mb-4">
                    <p className="text-neutral-700 text-sm leading-relaxed">
                      {message.content}
                    </p>
                  </div>
                  
                  {/* Property & Unit Info */}
                  {(message.property || message.unit) && (
                    <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 mb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Building className="w-4 h-4 text-neutral-600" />
                        <span className="font-medium text-neutral-900 text-sm">Property Details</span>
                      </div>
                      
                      <div className="text-sm text-neutral-600">
                        {message.property?.name}
                        {message.unit && ` - Unit ${message.unit.unitNumber}`}
                      </div>
                    </div>
                  )}
                  
                  {/* Attachments */}
                  {message.attachments && message.attachments.length > 0 && (
                    <div className="flex items-center gap-2 mb-4">
                      <Paperclip className="w-4 h-4 text-neutral-600" />
                      <span className="text-sm text-neutral-600">
                        {message.attachments.length} attachment{message.attachments.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                  
                  {/* Message Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-neutral-200">
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(message.createdAt)}</span>
                      {message.readAt && (
                        <>
                          <span className="text-neutral-400">•</span>
                          <span>Read {formatDate(message.readAt)}</span>
                        </>
                      )}
                    </div>
                    
                    <button
                      onClick={() => handleReply(message)}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Reply className="w-4 h-4" />
                      Reply
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Reply Modal */}
        {selectedMessage && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b border-neutral-200">
                <h3 className="text-lg font-semibold text-neutral-900">
                  Reply to: {selectedMessage.subject}
                </h3>
                <p className="text-sm text-neutral-600 mt-1">
                  To: {selectedMessage.sender.firstName} {selectedMessage.sender.lastName}
                </p>
              </div>
              
              <div className="p-6">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply..."
                  rows={6}
                  className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                />
              </div>
              
              <div className="flex items-center justify-end gap-3 p-6 border-t border-neutral-200">
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-2 text-neutral-700 bg-white border border-neutral-200 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={sendReply}
                  disabled={!replyText.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Send Reply
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

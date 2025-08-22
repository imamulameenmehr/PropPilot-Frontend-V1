import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  Organization, 
  OrganizationMember,
  Property, 
  Unit, 
  Lease, 
  Payment, 
  MaintenanceRequest, 
  Document, 
  Invite, 
  Address, 
  AnalyticsData, 
  AssistantConversation,
  ApiResponse,
  PaginatedResponse,
  AuthTokens,
  LoginCredentials,
  SignupData,
  StripePlan,
  // New types
  AnalyticsDashboard,
  FinancialAnalytics,
  OccupancyAnalytics,
  MaintenanceAnalytics,
  TenantAnalytics,
  PredictiveAnalytics,
  AnalyticsReport,
  AIConversation,
  AIConversationContext,
  AIMessage,
  AIAnalysisResult,
  AIDocumentQuery,
  PasswordResetRequest,
  PasswordResetToken,
  PasswordResetData,
  PasswordChangeData,
  ApiError,
  ValidationError,
  DocumentAnalysis,
  UserProfile,
  OrganizationSettings,
  OnboardingStep,
  AuthResponse,
  OCRResponse,
  CreateOrganizationData
} from '@/types';

// API Base URL - matches backend server port
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          // Attempt to refresh token
          const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
            refreshToken,
          });
          
          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, redirect to login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  // Step 1: Request email verification
  requestVerification: async (email: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post('/api/auth/request-verification', { email });
    return response.data;
  },

  // Step 2: Verify token and prepare signup
  verifyAndPrepareSignup: async (token: string): Promise<{ email: string; message: string; isInvitation?: boolean; role?: string; organizationName?: string; organizationId?: string }> => {
    const response: AxiosResponse<{ email: string; message: string; isInvitation?: boolean; role?: string; organizationName?: string; organizationId?: string }> = await api.post('/api/auth/verify-and-prepare-signup', { token });
    return response.data;
  },

  // Step 3: Upload document for OCR
  uploadDocument: async (file: File, token: string): Promise<{ documentId: string; message: string; extractedData: OCRResponse; fileUrl: string }> => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('token', token);
    // Add documentType for ID verification during signup
    formData.append('documentType', 'DRIVERS_LICENSE'); // Default to driver's license
    // We need to get the email from localStorage since this is during signup
    const signupEmail = typeof window !== 'undefined' ? localStorage.getItem('signupEmail') : null;
    if (signupEmail) {
      formData.append('email', signupEmail);
    }
    
    // Use the upload-id endpoint which is designed for signup flow
    const response: AxiosResponse<{ documentId: string; message: string; extractedData: OCRResponse; fileUrl: string }> = await api.post('/api/documents/upload-id', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Step 4: Extract data from document
  extractDocumentData: async (documentId: string): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.post(`/api/documents/${documentId}/extract`);
    return response.data;
  },

  // Step 5: Complete signup
  signup: async (data: SignupData): Promise<{ message: string; token: string; user: any }> => {
    const response: AxiosResponse<{ message: string; token: string; user: any }> = await api.post('/api/auth/signup', data);
    return response.data;
  },

  // Login
  login: async (credentials: LoginCredentials): Promise<AuthResponse & { message: string }> => {
    const response: AxiosResponse<AuthResponse & { message: string }> = await api.post('/api/auth/login', credentials);
    return response.data;
  },

  // Refresh token
  refreshToken: async (refreshToken: string): Promise<ApiResponse<{ accessToken: string }>> => {
    const response: AxiosResponse<ApiResponse<{ accessToken: string }>> = await api.post('/api/auth/refresh', { refreshToken });
    return response.data;
  },

  // Logout
  logout: async (): Promise<void> => {
    await api.post('/api/auth/logout');
  },

  // NEW: Password Reset Endpoints
  forgotPassword: async (data: PasswordResetRequest): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post('/api/auth/forgot-password', data);
    return response.data;
  },

  resetPassword: async (data: PasswordResetData): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post('/api/auth/reset-password', data);
    return response.data;
  },

  changePassword: async (data: PasswordChangeData): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post('/api/auth/change-password', data);
    return response.data;
  },

  verifyResetToken: async (token: string): Promise<{ valid: boolean; message: string; email?: string; error?: string }> => {
    const response: AxiosResponse<{ valid: boolean; message: string; email?: string; error?: string }> = await api.post('/api/auth/verify-reset-token', { token });
    return response.data;
  },

  // Get current user profile
  getProfile: async (): Promise<ApiResponse<UserProfile>> => {
    const response: AxiosResponse<ApiResponse<UserProfile>> = await api.get('/api/auth/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (data: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> => {
    const response: AxiosResponse<ApiResponse<UserProfile>> = await api.put('/api/auth/profile', data);
    return response.data;
  }
};

// Organizations API
export const organizationsAPI = {
  // Get current organization
  getCurrent: async (): Promise<ApiResponse<{organization: Organization}>> => {
    const response: AxiosResponse<ApiResponse<{organization: Organization}>> = await api.get('/api/organizations/current');
    return response.data;
  },

  // Get organization by ID
  get: async (id: string): Promise<ApiResponse<Organization>> => {
    const response: AxiosResponse<ApiResponse<Organization>> = await api.get(`/api/organizations/${id}`);
    return response.data;
  },

  // Create organization
  create: async (data: CreateOrganizationData): Promise<{ organization: Organization; onboardingFlag: boolean }> => {
    const response: AxiosResponse<{ organization: Organization; onboardingFlag: boolean }> = await api.post('/api/organizations', data);
    return response.data;
  },

  // Update organization
  update: async (id: string, data: Partial<Organization>): Promise<ApiResponse<Organization>> => {
    const response: AxiosResponse<ApiResponse<Organization>> = await api.put(`/api/organizations/${id}`, data);
    return response.data;
  },

  // Get organization members
  getMembers: async (id: string): Promise<ApiResponse<OrganizationMember[]>> => {
    const response: AxiosResponse<ApiResponse<OrganizationMember[]>> = await api.get(`/api/organizations/${id}/members`);
    return response.data;
  },

  // Add member to organization
  addMember: async (id: string, data: { email: string; role: string }): Promise<ApiResponse<OrganizationMember>> => {
    const response: AxiosResponse<ApiResponse<OrganizationMember>> = await api.post(`/api/organizations/${id}/members`, data);
    return response.data;
  },

  // Update member role
  updateMember: async (id: string, memberId: string, data: { role: string }): Promise<ApiResponse<OrganizationMember>> => {
    const response: AxiosResponse<ApiResponse<OrganizationMember>> = await api.put(`/api/organizations/${id}/members/${memberId}`, data);
    return response.data;
  },

  // Remove member from organization
  removeMember: async (id: string, memberId: string): Promise<ApiResponse<void>> => {
    const response: AxiosResponse<ApiResponse<void>> = await api.delete(`/api/organizations/${id}/members/${memberId}`);
    return response.data;
  },

  // Get organization settings
  getSettings: async (id: string): Promise<ApiResponse<OrganizationSettings>> => {
    const response: AxiosResponse<ApiResponse<OrganizationSettings>> = await api.get(`/api/organizations/${id}/settings`);
    return response.data;
  },

  // Update organization settings
  updateSettings: async (id: string, data: Partial<OrganizationSettings>): Promise<ApiResponse<OrganizationSettings>> => {
    const response: AxiosResponse<ApiResponse<OrganizationSettings>> = await api.put(`/api/organizations/${id}/settings`, data);
    return response.data;
  }
};

// Properties API
export const propertiesAPI = {
  // Get all properties
  getAll: async (): Promise<PaginatedResponse<Property>> => {
    const response: AxiosResponse<PaginatedResponse<Property>> = await api.get('/api/properties');
    return response.data;
  },

  // Get property by ID
  getById: async (id: string): Promise<Property> => {
    const response: AxiosResponse<Property> = await api.get(`/api/properties/${id}`);
    return response.data;
  },

  // Create property
  create: async (data: Partial<Property>): Promise<ApiResponse<Property>> => {
    const response: AxiosResponse<ApiResponse<Property>> = await api.post('/api/properties', data);
    return response.data;
  },

  // Update property
  update: async (id: string, data: Partial<Property>): Promise<ApiResponse<Property>> => {
    const response: AxiosResponse<ApiResponse<Property>> = await api.put(`/api/properties/${id}`, data);
    return response.data;
  },

  // Delete property
  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/api/properties/${id}`);
    return response.data;
  }
};

// Units API
export const unitsAPI = {
  // Get all units
  getAll: async (): Promise<PaginatedResponse<Unit>> => {
    const response: AxiosResponse<PaginatedResponse<Unit>> = await api.get('/api/units');
    return response.data;
  },

  // Get units by property
  getByProperty: async (propertyId: string): Promise<Unit[]> => {
    const response: AxiosResponse<Unit[]> = await api.get(`/api/properties/${propertyId}/units`);
    return response.data;
  },

  // Create unit
  create: async (data: Partial<Unit>): Promise<ApiResponse<Unit>> => {
    const response: AxiosResponse<ApiResponse<Unit>> = await api.post('/api/units', data);
    return response.data;
  },

  // Update unit
  update: async (id: string, data: Partial<Unit>): Promise<ApiResponse<Unit>> => {
    const response: AxiosResponse<ApiResponse<Unit>> = await api.put(`/api/units/${id}`, data);
    return response.data;
  },

  // Delete unit
  delete: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/api/units/${id}`);
    return response.data;
  }
};

// Leases API
export const leasesAPI = {
  // Get all leases
  getAll: async (): Promise<PaginatedResponse<Lease>> => {
    const response: AxiosResponse<PaginatedResponse<Lease>> = await api.get('/api/leases');
    return response.data;
  },

  // Get lease by ID
  getById: async (id: string): Promise<Lease> => {
    const response: AxiosResponse<Lease> = await api.get(`/api/leases/${id}`);
    return response.data;
  },

  // Create lease
  create: async (data: Partial<Lease>): Promise<ApiResponse<Lease>> => {
    const response: AxiosResponse<ApiResponse<Lease>> = await api.post('/api/leases', data);
    return response.data;
  },

  // Update lease
  update: async (id: string, data: Partial<Lease>): Promise<ApiResponse<Lease>> => {
    const response: AxiosResponse<ApiResponse<Lease>> = await api.put(`/api/leases/${id}`, data);
    return response.data;
  },

  // Terminate lease
  terminate: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post(`/api/leases/${id}/terminate`);
    return response.data;
  }
};

// Payments API
export const paymentsAPI = {
  // Get all payments
  getAll: async (): Promise<PaginatedResponse<Payment>> => {
    const response: AxiosResponse<PaginatedResponse<Payment>> = await api.get('/api/payments');
    return response.data;
  },

  // Get payment by ID
  getById: async (id: string): Promise<Payment> => {
    const response: AxiosResponse<Payment> = await api.get(`/api/payments/${id}`);
    return response.data;
  },

  // Create payment
  create: async (data: Partial<Payment>): Promise<ApiResponse<Payment>> => {
    const response: AxiosResponse<ApiResponse<Payment>> = await api.post('/api/payments', data);
    return response.data;
  },

  // Process payment with Stripe
  processPayment: async (id: string, stripeToken: string): Promise<ApiResponse<Payment>> => {
    const response: AxiosResponse<ApiResponse<Payment>> = await api.post(`/api/payments/${id}/process`, { stripeToken });
    return response.data;
  }
};

// Maintenance API
export const maintenanceAPI = {
  // Get all maintenance requests
  getAll: async (): Promise<PaginatedResponse<MaintenanceRequest>> => {
    const response: AxiosResponse<PaginatedResponse<MaintenanceRequest>> = await api.get('/api/maintenance');
    return response.data;
  },

  // Get maintenance request by ID
  getById: async (id: string): Promise<MaintenanceRequest> => {
    const response: AxiosResponse<MaintenanceRequest> = await api.get(`/api/maintenance/${id}`);
    return response.data;
  },

  // Create maintenance request
  create: async (data: Partial<MaintenanceRequest>): Promise<ApiResponse<MaintenanceRequest>> => {
    const response: AxiosResponse<ApiResponse<MaintenanceRequest>> = await api.post('/api/maintenance', data);
    return response.data;
  },

  // Update maintenance request
  update: async (id: string, data: Partial<MaintenanceRequest>): Promise<ApiResponse<MaintenanceRequest>> => {
    const response: AxiosResponse<ApiResponse<MaintenanceRequest>> = await api.put(`/api/maintenance/${id}`, data);
    return response.data;
  },

  // Assign vendor
  assignVendor: async (id: string, vendorId: string): Promise<ApiResponse<MaintenanceRequest>> => {
    const response: AxiosResponse<ApiResponse<MaintenanceRequest>> = await api.post(`/api/maintenance/${id}/assign-vendor`, { vendorId });
    return response.data;
  }
};

// Documents API
export const documentsAPI = {
  // Upload document
  upload: async (file: File, type: string, metadata?: any): Promise<ApiResponse<Document>> => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', type);
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }
    
    const response: AxiosResponse<ApiResponse<Document>> = await api.post('/api/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Get documents
  getAll: async (filters?: any): Promise<ApiResponse<Document[]>> => {
    const response: AxiosResponse<ApiResponse<Document[]>> = await api.get('/api/documents', { params: filters });
    return response.data;
  },

  // Get document by ID
  getById: async (id: string): Promise<ApiResponse<Document>> => {
    const response: AxiosResponse<ApiResponse<Document>> = await api.get(`/api/documents/${id}`);
    return response.data;
  },

  // Update document
  update: async (id: string, data: Partial<Document>): Promise<ApiResponse<Document>> => {
    const response: AxiosResponse<ApiResponse<Document>> = await api.put(`/api/documents/${id}`, data);
    return response.data;
  },

  // Delete document
  delete: async (id: string): Promise<ApiResponse<void>> => {
    const response: AxiosResponse<ApiResponse<void>> = await api.delete(`/api/documents/${id}`);
    return response.data;
  },

  // Extract data from document
  extract: async (id: string): Promise<ApiResponse<any>> => {
    const response: AxiosResponse<ApiResponse<any>> = await api.post(`/api/documents/${id}/extract`);
    return response.data;
  },

  // Query document with AI
  query: async (id: string, query: string): Promise<ApiResponse<AIDocumentQuery>> => {
    const response: AxiosResponse<ApiResponse<AIDocumentQuery>> = await api.post(`/api/documents/${id}/query`, { query });
    return response.data;
  },

  // Get document analysis
  getAnalysis: async (id: string): Promise<ApiResponse<DocumentAnalysis>> => {
    const response: AxiosResponse<ApiResponse<DocumentAnalysis>> = await api.get(`/api/documents/${id}/analysis`);
    return response.data;
  }
};

// Invites API
export const invitesAPI = {
  // Get all invites
  getAll: async (): Promise<PaginatedResponse<Invite>> => {
    const response: AxiosResponse<PaginatedResponse<Invite>> = await api.get('/api/invites');
    return response.data;
  },

  // Create invite
  create: async (data: Partial<Invite>): Promise<ApiResponse<Invite>> => {
    const response: AxiosResponse<ApiResponse<Invite>> = await api.post('/api/invites', data);
    return response.data;
  },

  // Accept invite
  accept: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.post(`/api/invites/${id}/accept`);
    return response.data;
  },

  // Cancel invite
  cancel: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/api/invites/${id}`);
    return response.data;
  }
};

// Addresses API
export const addressesAPI = {
  // Search addresses
  search: async (query: string): Promise<Address[]> => {
    const response: AxiosResponse<Address[]> = await api.get(`/api/addresses/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }
};

// Analytics API
export const analyticsAPI = {
  // Dashboard analytics
  getDashboard: async (dateRange: string = '30d'): Promise<ApiResponse<AnalyticsDashboard>> => {
    const response: AxiosResponse<ApiResponse<AnalyticsDashboard>> = await api.get(`/api/analytics/dashboard?dateRange=${dateRange}`);
    return response.data;
  },

  // Financial analytics
  getFinancial: async (dateRange: string = '30d'): Promise<ApiResponse<FinancialAnalytics>> => {
    const response: AxiosResponse<ApiResponse<FinancialAnalytics>> = await api.get(`/api/analytics/financial?dateRange=${dateRange}`);
    return response.data;
  },

  // Occupancy analytics
  getOccupancy: async (dateRange: string = '30d'): Promise<ApiResponse<OccupancyAnalytics>> => {
    const response: AxiosResponse<ApiResponse<OccupancyAnalytics>> = await api.get(`/api/analytics/occupancy?dateRange=${dateRange}`);
    return response.data;
  },

  // Maintenance analytics
  getMaintenance: async (dateRange: string = '30d'): Promise<ApiResponse<MaintenanceAnalytics>> => {
    const response: AxiosResponse<ApiResponse<MaintenanceAnalytics>> = await api.get(`/api/analytics/maintenance?dateRange=${dateRange}`);
    return response.data;
  },

  // Tenant analytics
  getTenants: async (dateRange: string = '30d'): Promise<ApiResponse<TenantAnalytics>> => {
    const response: AxiosResponse<ApiResponse<TenantAnalytics>> = await api.get(`/api/analytics/tenants?dateRange=${dateRange}`);
    return response.data;
  },

  // Predictive analytics
  getPredictions: async (dateRange: string = '30d'): Promise<ApiResponse<PredictiveAnalytics>> => {
    const response: AxiosResponse<ApiResponse<PredictiveAnalytics>> = await api.get(`/api/analytics/predictions?dateRange=${dateRange}`);
    return response.data;
  },

  // Generate custom reports
  generateReport: async (type: string, dateRange: { start: string; end: string }, format: string = 'JSON'): Promise<ApiResponse<AnalyticsReport>> => {
    const response: AxiosResponse<ApiResponse<AnalyticsReport>> = await api.post('/api/analytics/reports/generate', {
      type,
      dateRange,
      format
    });
    return response.data;
  },

  // Get report by ID
  getReport: async (reportId: string): Promise<ApiResponse<AnalyticsReport>> => {
    const response: AxiosResponse<ApiResponse<AnalyticsReport>> = await api.get(`/api/analytics/reports/${reportId}`);
    return response.data;
  }
};

// NEW: Enhanced AI Service API
export const aiServiceAPI = {
  // Create new conversation
  createConversation: async (context?: Partial<AIConversationContext>): Promise<ApiResponse<AIConversation>> => {
    const response: AxiosResponse<ApiResponse<AIConversation>> = await api.post('/api/assistant/conversation', { context });
    return response.data;
  },

  // Send message to assistant
  sendMessage: async (conversationId: string, message: string, context?: any): Promise<ApiResponse<AIMessage>> => {
    const response: AxiosResponse<ApiResponse<AIMessage>> = await api.post(`/api/assistant/${conversationId}/message`, {
      message,
      context
    });
    return response.data;
  },

  // Get conversation history
  getConversation: async (conversationId: string): Promise<ApiResponse<AIConversation>> => {
    const response: AxiosResponse<ApiResponse<AIConversation>> = await api.get(`/api/assistant/${conversationId}`);
    return response.data;
  },

  // Get user conversations
  getUserConversations: async (): Promise<ApiResponse<AIConversation[]>> => {
    const response: AxiosResponse<ApiResponse<AIConversation[]>> = await api.get('/api/assistant/conversations');
    return response.data;
  },

  // Analyze document with AI
  analyzeDocument: async (documentId: string, query?: string): Promise<ApiResponse<AIAnalysisResult>> => {
    const response: AxiosResponse<ApiResponse<AIAnalysisResult>> = await api.post(`/api/assistant/analyze-document`, {
      documentId,
      query
    });
    return response.data;
  },

  // Get AI suggestions
  getSuggestions: async (context: string): Promise<ApiResponse<string[]>> => {
    const response: AxiosResponse<ApiResponse<string[]>> = await api.post('/api/assistant/suggestions', { context });
    return response.data;
  },

  // Get AI service health
  getHealth: async (): Promise<ApiResponse<{ status: string; uptime: number; version: string }>> => {
    const response: AxiosResponse<ApiResponse<{ status: string; uptime: number; version: string }>> = await api.get('/api/assistant/health');
    return response.data;
  }
};

// Onboarding API
export const onboardingAPI = {
  // Get current step
  getCurrentStep: async (): Promise<OnboardingStep> => {
    const response: AxiosResponse<OnboardingStep> = await api.get('/api/onboarding/current-step');
    return response.data;
  },

  // Update step
  updateStep: async (step: number): Promise<ApiResponse<OnboardingStep>> => {
    const response: AxiosResponse<ApiResponse<OnboardingStep>> = await api.post('/api/onboarding/update-step', { step });
    return response.data;
  },

  // Upload organization document
  uploadOrgDocument: async (file: File, type: string): Promise<ApiResponse<Document>> => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', type);
    
    const response: AxiosResponse<ApiResponse<Document>> = await api.post('/api/onboarding/document-upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Connect bank account
  connectBank: async (): Promise<ApiResponse<{ url: string }>> => {
    const response: AxiosResponse<ApiResponse<{ url: string }>> = await api.post('/api/onboarding/connect-bank');
    return response.data;
  }
};

export default api;

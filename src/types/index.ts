export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  organizationId?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'SUPER_ADMIN' | 'OWNER' | 'MANAGER' | 'TENANT' | 'VENDOR';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING';

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  website?: string;
  ein?: string;
  status: OrganizationStatus;
  ownerId: string;
  owner: User;
  members: OrganizationMember[];
  properties: Property[];
  createdAt: string;
  updatedAt: string;
}

// Interface for creating an organization (matches backend schema)
export interface CreateOrganizationData {
  name: string;
  ein: string;
  address: string;
  einDocumentId?: string;
}

export type OrganizationType = 'LLC' | 'CORPORATION' | 'PARTNERSHIP' | 'SOLE_PROPRIETORSHIP';
export type OrganizationStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED';

export interface OrganizationMember {
  id: string;
  userId: string;
  organizationId: string;
  role: UserRole;
  joinedAt: string;
  user: User;
}

export interface Property {
  id: string;
  name: string;
  type: PropertyType;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  units: Unit[];
  organizationId: string;
  status: PropertyStatus;
  createdAt: string;
  updatedAt: string;
}

export type PropertyType = 'APARTMENT' | 'HOUSE' | 'VILLA' | 'COMMERCIAL' | 'MIXED';
export type PropertyStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'SOLD';

export interface Unit {
  id: string;
  name: string;
  type: UnitType;
  bedrooms: number;
  bathrooms: number;
  squareFootage: number;
  rent: number;
  status: UnitStatus;
  propertyId: string;
  tenantId?: string;
  leaseId?: string;
  createdAt: string;
  updatedAt: string;
}

export type UnitType = 'STUDIO' | 'ONE_BEDROOM' | 'TWO_BEDROOM' | 'THREE_BEDROOM' | 'FOUR_PLUS_BEDROOM';
export type UnitStatus = 'VACANT' | 'OCCUPIED' | 'MAINTENANCE' | 'RESERVED';

export interface Lease {
  id: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  status: LeaseStatus;
  unitId: string;
  tenantId: string;
  organizationId: string;
  unit: Unit;
  tenant: User;
  payments: Payment[];
  createdAt: string;
  updatedAt: string;
}

export type LeaseStatus = 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | 'PENDING';

export interface Payment {
  id: string;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  dueDate: string;
  paidDate?: string;
  leaseId: string;
  tenantId: string;
  organizationId: string;
  stripePaymentId?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentType = 'RENT' | 'SECURITY_DEPOSIT' | 'LATE_FEE' | 'MAINTENANCE_FEE';
export type PaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  category: MaintenanceCategory;
  unitId: string;
  tenantId: string;
  vendorId?: string;
  organizationId: string;
  unit: Unit;
  tenant: User;
  vendor?: User;
  createdAt: string;
  updatedAt: string;
}

export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type MaintenanceStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type MaintenanceCategory = 'PLUMBING' | 'ELECTRICAL' | 'HVAC' | 'APPLIANCE' | 'STRUCTURAL' | 'OTHER';

export interface Document {
  id: string;
  fileName: string;
  originalName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  documentType: DocumentType;
  extractedData?: any;
  userId?: string;
  organizationId?: string;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = 'DRIVERS_LICENSE' | 'NON_DRIVERS_ID' | 'EIN_CERTIFICATE' | 'LEASE_AGREEMENT' | 'MAINTENANCE_INVOICE' | 'OTHER';

export interface Invite {
  id: string;
  email: string;
  role: UserRole;
  organizationId: string;
  status: InviteStatus;
  expiresAt: string;
  invitedBy: string;
  organization: Organization;
  invitedByUser: User;
  createdAt: string;
  updatedAt: string;
}

export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'CANCELLED';

export interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
}

export interface AnalyticsData {
  totalIncome: number;
  totalExpenses: number;
  totalProperties: number;
  totalUnits: number;
  occupancyRate: number;
  averageRent: number;
  monthlyRevenue: number[];
  monthlyExpenses: number[];
  propertyPerformance: PropertyPerformance[];
}

export interface PropertyPerformance {
  propertyId: string;
  propertyName: string;
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  occupancyRate: number;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AssistantConversation {
  id: string;
  userId: string;
  organizationId: string;
  messages: AssistantMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  confirmPassword: string;
  dateOfBirth?: string;
  licenseNumber?: string;
  address?: string;
}

export interface OnboardingStep {
  id: string;
  userId: string;
  currentStep: number;
  completedSteps: number[];
  createdAt: string;
  updatedAt: string;
}

export interface StripePlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  stripePriceId: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  userId: string;
  organizationId?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  createdAt: string;
}

export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'PAYMENT' | 'MAINTENANCE' | 'LEASE' | 'SYSTEM';

// Enhanced Analytics Types
export interface AnalyticsDashboard {
  properties: {
    total: number;
    active: number;
    maintenance: number;
  };
  units: {
    total: number;
    occupied: number;
    vacant: number;
    occupancyRate: number;
  };
  financial: {
    totalRevenue: number;
    pendingPayments: number;
    overduePayments: number;
    averageRent: number;
  };
  maintenance: {
    total: number;
    pending: number;
    completed: number;
    averageResolutionTime: number;
  };
  leases: {
    active: number;
    expiring: number;
    totalTenants: number;
  };
  vendors: {
    total: number;
    active: number;
  };
  trends: {
    revenueGrowth: number;
    occupancyTrend: number;
    maintenanceTrend: number;
  };
}

export interface FinancialAnalytics {
  revenue: {
    total: number;
    monthly: number[];
    byProperty: Array<{ propertyId: string; propertyName: string; revenue: number }>;
    byMonth: Array<{ month: string; revenue: number }>;
  };
  payments: {
    total: number;
    pending: number;
    overdue: number;
    collectionRate: number;
    averagePaymentTime: number;
  };
  expenses: {
    total: number;
    maintenance: number;
    utilities: number;
    insurance: number;
    taxes: number;
  };
  profitability: {
    netIncome: number;
    profitMargin: number;
    roi: number;
  };
}

export interface OccupancyAnalytics {
  current: {
    totalUnits: number;
    occupiedUnits: number;
    vacantUnits: number;
    occupancyRate: number;
  };
  trends: {
    monthly: Array<{ month: string; occupancyRate: number }>;
    byProperty: Array<{ propertyId: string; propertyName: string; occupancyRate: number }>;
  };
  maintenance: {
    impactOnOccupancy: number;
    averageVacancyDuration: number;
  };
  forecasting: {
    predictedOccupancy: number;
    confidence: number;
  };
}

export interface MaintenanceAnalytics {
  overview: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    cancelled: number;
  };
  performance: {
    averageResolutionTime: number;
    averageCost: number;
    satisfactionRate: number;
  };
  byPriority: Array<{ priority: string; count: number; averageTime: number }>;
  byVendor: Array<{ vendorId: string; vendorName: string; completed: number; averageRating: number }>;
  trends: {
    monthly: Array<{ month: string; count: number; cost: number }>;
    byProperty: Array<{ propertyId: string; propertyName: string; count: number; cost: number }>;
  };
}

export interface TenantAnalytics {
  overview: {
    total: number;
    active: number;
    new: number;
    departing: number;
  };
  credit: {
    averageScore: number;
    distribution: Array<{ range: string; count: number }>;
    riskAssessment: 'LOW' | 'MEDIUM' | 'HIGH';
  };
  payments: {
    onTimeRate: number;
    averageDelay: number;
    totalCollected: number;
  };
  tenancy: {
    averageDuration: number;
    retentionRate: number;
    satisfactionScore: number;
  };
}

export interface PredictiveAnalytics {
  maintenance: {
    nextMaintenanceDate: string;
    predictedCost: number;
    confidence: number;
    recommendations: string[];
  };
  revenue: {
    nextMonthForecast: number;
    growthPrediction: number;
    confidence: number;
  };
  occupancy: {
    vacancyPrediction: number;
    optimalRentPrice: number;
    marketTrends: string[];
  };
  risk: {
    tenantRiskScore: number;
    propertyRiskScore: number;
    recommendations: string[];
  };
}

export interface AnalyticsReport {
  id: string;
  type: 'DASHBOARD' | 'FINANCIAL' | 'OCCUPANCY' | 'MAINTENANCE' | 'TENANT' | 'PREDICTIVE' | 'CUSTOM';
  title: string;
  description: string;
  data: any;
  dateRange: {
    start: string;
    end: string;
  };
  generatedAt: string;
  format: 'JSON' | 'CSV' | 'PDF';
  organizationId: string;
}

// Enhanced AI Service Types
export interface AIConversation {
  conversationId: string;
  userId: string;
  context: AIConversationContext;
  messageHistory: AIMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AIConversationContext {
  userId: string;
  userRole: UserRole;
  organizationId: string;
  organizationName: string;
  currentPage?: string;
  currentAction?: string;
  preferences?: Record<string, any>;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    suggestions?: string[];
    actions?: string[];
    relatedData?: any;
  };
}

export interface AIAnalysisResult {
  analysis: string;
  suggestions: string[];
  confidence: number;
  relatedData?: any;
  nextSteps?: string[];
}

export interface AIDocumentQuery {
  documentId: string;
  query: string;
  context?: string;
  response: string;
  confidence: number;
  relatedDocuments?: string[];
}

// Password Reset Types
export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetToken {
  token: string;
  email: string;
}

export interface PasswordResetData {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// Enhanced Error Handling Types
export interface ApiError {
  message: string;
  code: string;
  correlationId: string;
  details?: any;
  timestamp: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// Enhanced Document Types
export interface DocumentAnalysis {
  id: string;
  documentId: string;
  analysis: string;
  extractedData: Record<string, any>;
  confidence: number;
  suggestions: string[];
  createdAt: string;
}

// Enhanced User Types
export interface UserProfile extends User {
  phone?: string;
  address?: string;
  preferences?: {
    notifications: boolean;
    emailUpdates: boolean;
    theme: 'light' | 'dark' | 'auto';
    language: string;
  };
  lastLoginAt?: string;
  loginCount: number;
}

// Enhanced Organization Types
export interface OrganizationSettings {
  id: string;
  organizationId: string;
  features: {
    analytics: boolean;
    aiAssistant: boolean;
    advancedReporting: boolean;
    integrations: boolean;
  };
  preferences: {
    defaultCurrency: string;
    timezone: string;
    dateFormat: string;
    notifications: boolean;
  };
  billing: {
    plan: string;
    status: 'active' | 'trial' | 'expired' | 'cancelled';
    nextBillingDate?: string;
    amount: number;
  };
}

// Onboarding Types
export interface OnboardingStep {
  id: string;
  userId: string;
  currentStep: number;
  totalSteps: number;
  completedSteps: number[];
  data: Record<string, any>;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  createdAt: string;
  updatedAt: string;
}

// Enhanced OCR Response Types
export interface OCRResponse {
  // Document Information
  documentType?: string;
  confidence?: number;
  
  // Personal Information (ID Documents)
  firstName?: string;
  lastName?: string;
  fullName?: string;
  dateOfBirth?: string;
  gender?: string;
  height?: string;
  eyeColor?: string;
  
  // ID/License Information
  licenseNumber?: string;
  issueDate?: string;
  expiryDate?: string;
  
  // Address Information
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  
  // Business Information (EIN Documents)
  ein?: string;
  organizationName?: string;
  legalName?: string;
  businessType?: string;
  
  // Lease Information
  tenantName?: string;
  landlordName?: string;
  propertyAddress?: string;
  rentAmount?: string;
  leaseStartDate?: string;
  leaseEndDate?: string;
  securityDeposit?: string;
  utilities?: string;
  
  // Receipt Information
  vendorName?: string;
  amount?: string;
  date?: string;
  items?: string;
  paymentMethod?: string;
  receiptNumber?: string;
  
  // General Information
  keyInformation?: string;
  relevantFields?: Record<string, any>;
  
  // Raw OCR Data
  fullText?: string;
  
  // AI Enhancement Metadata
  _aiEnhanced?: boolean;
  _geminiModel?: string;
  _correlationId?: string;
  _processingTime?: number;
}

// RBAC System Types
export type Capability = 
  // Super Admin Capabilities
  | 'platform:read' | 'platform:write'
  | 'organizations:read' | 'organizations:write' | 'organizations:delete'
  | 'users:read' | 'users:write' | 'users:delete' | 'users:impersonate'
  | 'system:health' | 'system:audit' | 'system:features' | 'system:integrations'
  
  // Organization-level Capabilities
  | 'org:read' | 'org:write' | 'org:admin'
  | 'org:properties:read' | 'org:properties:write' | 'org:properties:delete'
  | 'org:units:read' | 'org:units:write' | 'org:units:delete'
  | 'org:tenants:read' | 'org:tenants:write' | 'org:tenants:delete'
  | 'org:leases:read' | 'org:leases:write' | 'org:leases:delete'
  | 'org:maintenance:read' | 'org:maintenance:write' | 'org:maintenance:assign'
  | 'org:vendors:read' | 'org:vendors:write' | 'org:vendors:invite'
  | 'org:payments:read' | 'org:payments:write' | 'org:payments:refund'
  | 'org:documents:read' | 'org:documents:write' | 'org:documents:delete'
  | 'org:analytics:read' | 'org:analytics:export'
  | 'org:team:read' | 'org:team:invite' | 'org:team:remove'
  
  // Backend RBAC Capabilities (actual permissions)
  | 'invite:create' | 'invite:read' | 'invite:delete' | 'invite:resend' | 'invite:list'
  | 'user:create' | 'user:read' | 'user:update' | 'user:delete' | 'user:list'
  
  // Property-level Capabilities (for Managers)
  | 'property:read' | 'property:write'
  | 'property:units:read' | 'property:units:write'
  | 'property:tenants:read' | 'property:tenants:write'
  | 'property:leases:read' | 'property:leases:write'
  | 'property:maintenance:read' | 'property:maintenance:write'
  | 'property:payments:read' | 'property:payments:manual'
  | 'property:documents:read' | 'property:documents:write'
  
  // Self-scoped Capabilities (for Tenants)
  | 'self:lease:read' | 'self:payments:read' | 'self:payments:make'
  | 'self:maintenance:read' | 'self:maintenance:create'
  | 'self:documents:read' | 'self:documents:upload'
  | 'self:profile:read' | 'self:profile:write'
  
  // Vendor-scoped Capabilities
  | 'vendor:jobs:read' | 'vendor:jobs:accept' | 'vendor:jobs:complete'
  | 'vendor:schedule:read' | 'vendor:schedule:write'
  | 'vendor:docs:read' | 'vendor:docs:upload'
  | 'vendor:invoices:read' | 'vendor:invoices:create'
  | 'vendor:profile:read' | 'vendor:profile:write';

export interface RoleCapabilities {
  role: UserRole;
  capabilities: Capability[];
  scopes?: {
    organizationIds?: string[];
    propertyIds?: string[];
    tenantId?: string;
    vendorId?: string;
  };
}

export interface UserSession extends User {
  capabilities: Capability[];
  scopes?: {
    organizationIds?: string[];
    propertyIds?: string[];
    tenantId?: string;
    vendorId?: string;
  };
  currentOrganization?: Organization;
}

// Navigation Types for RBAC
export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon: any; // Lucide icon component
  requiredCapabilities: Capability[];
  badge?: string | number;
  children?: NavigationItem[];
}

// Dashboard Widget Types
export interface DashboardWidget {
  id: string;
  title: string;
  component: string;
  requiredCapabilities: Capability[];
  size: 'small' | 'medium' | 'large' | 'full';
  order: number;
  refreshInterval?: number;
}

// Action Permission Types
export interface ActionPermission {
  action: string;
  requiredCapabilities: Capability[];
  resourceScopes?: string[];
}

// Page Access Types
export interface PageAccess {
  path: string;
  requiredCapabilities: Capability[];
  redirectPath?: string;
}

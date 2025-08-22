import { UserRole, Capability, RoleCapabilities } from '@/types';

/**
 * RBAC Policy Configuration
 * Defines capabilities for each role based on the requirements from USER BASED FLOWS
 */
export const ROLE_CAPABILITIES: Record<UserRole, Capability[]> = {
  SUPER_ADMIN: [
    // Platform-wide access
    'platform:read', 'platform:write',
    'organizations:read', 'organizations:write', 'organizations:delete',
    'users:read', 'users:write', 'users:delete', 'users:impersonate',
    'system:health', 'system:audit', 'system:features', 'system:integrations',
    
    // Full organization access (all orgs)
    'org:read', 'org:write', 'org:admin',
    'org:properties:read', 'org:properties:write', 'org:properties:delete',
    'org:units:read', 'org:units:write', 'org:units:delete',
    'org:tenants:read', 'org:tenants:write', 'org:tenants:delete',
    'org:leases:read', 'org:leases:write', 'org:leases:delete',
    'org:maintenance:read', 'org:maintenance:write', 'org:maintenance:assign',
    'org:vendors:read', 'org:vendors:write', 'org:vendors:invite',
    'org:payments:read', 'org:payments:write', 'org:payments:refund',
    'org:documents:read', 'org:documents:write', 'org:documents:delete',
    'org:analytics:read', 'org:analytics:export',
    'invite:create', 'invite:read', 'invite:delete', 'invite:resend', 'invite:list',
    'user:read', 'user:list',
  ],

  OWNER: [
    // Organization-level access (their org only)
    'org:read', 'org:write', 'org:admin',
    'org:properties:read', 'org:properties:write', 'org:properties:delete',
    'org:units:read', 'org:units:write', 'org:units:delete',
    'org:tenants:read', 'org:tenants:write', 'org:tenants:delete',
    'org:leases:read', 'org:leases:write', 'org:leases:delete',
    'org:maintenance:read', 'org:maintenance:write', 'org:maintenance:assign',
    'org:vendors:read', 'org:vendors:write', 'org:vendors:invite',
    'org:payments:read', 'org:payments:write', 'org:payments:refund',
    'org:documents:read', 'org:documents:write', 'org:documents:delete',
    'org:analytics:read', 'org:analytics:export',
    'invite:create', 'invite:read', 'invite:delete', 'invite:resend', 'invite:list',
    'user:read', 'user:list',
  ],

  MANAGER: [
    // Property-level access (assigned properties only)
    'property:read', 'property:write',
    'property:units:read', 'property:units:write',
    'property:tenants:read', 'property:tenants:write',
    'property:leases:read', 'property:leases:write',
    'property:maintenance:read', 'property:maintenance:write',
    'property:payments:read', 'property:payments:manual',
    'property:documents:read', 'property:documents:write',
    
    // Limited org capabilities
    'org:vendors:read', 'org:vendors:invite', // Can invite vendors
    'org:analytics:read', // Can view analytics for assigned properties
    'invite:create', 'invite:read', 'invite:resend', 'invite:list', // Can invite vendors only
    'user:read', 'user:list', // Can view team members
  ],

  TENANT: [
    // Self-only access
    'self:lease:read',
    'self:payments:read', 'self:payments:make',
    'self:maintenance:read', 'self:maintenance:create',
    'self:documents:read', 'self:documents:upload',
    'self:profile:read', 'self:profile:write',
  ],

  VENDOR: [
    // Vendor job access
    'vendor:jobs:read', 'vendor:jobs:accept', 'vendor:jobs:complete',
    'vendor:schedule:read', 'vendor:schedule:write',
    'vendor:docs:read', 'vendor:docs:upload',
    'vendor:invoices:read', 'vendor:invoices:create',
    'vendor:profile:read', 'vendor:profile:write',
  ],
};

/**
 * Check if a user has a specific capability
 */
export function hasCapability(
  userCapabilities: Capability[],
  requiredCapability: Capability
): boolean {
  return userCapabilities.includes(requiredCapability);
}

/**
 * Check if a user has any of the required capabilities
 */
export function hasAnyCapability(
  userCapabilities: Capability[],
  requiredCapabilities: Capability[]
): boolean {
  return requiredCapabilities.some(cap => userCapabilities.includes(cap));
}

/**
 * Check if a user has all required capabilities
 */
export function hasAllCapabilities(
  userCapabilities: Capability[],
  requiredCapabilities: Capability[]
): boolean {
  return requiredCapabilities.every(cap => userCapabilities.includes(cap));
}

/**
 * Get capabilities for a specific role
 */
export function getRoleCapabilities(role: UserRole): Capability[] {
  return ROLE_CAPABILITIES[role] || [];
}

/**
 * Check if a role has access to a specific capability
 */
export function roleHasCapability(role: UserRole, capability: Capability): boolean {
  return ROLE_CAPABILITIES[role]?.includes(capability) || false;
}

/**
 * Get user capabilities with role-based scoping
 */
export function getUserCapabilities(
  role: UserRole,
  scopes?: {
    organizationIds?: string[];
    propertyIds?: string[];
    tenantId?: string;
    vendorId?: string;
  }
): RoleCapabilities {
  return {
    role,
    capabilities: getRoleCapabilities(role),
    scopes,
  };
}

/**
 * Utility to create a capability checker function
 */
export function createCapabilityChecker(userCapabilities: Capability[]) {
  return {
    can: (capability: Capability) => hasCapability(userCapabilities, capability),
    canAny: (capabilities: Capability[]) => hasAnyCapability(userCapabilities, capabilities),
    canAll: (capabilities: Capability[]) => hasAllCapabilities(userCapabilities, capabilities),
  };
}

/**
 * Filter items based on user capabilities
 */
export function filterByCapabilities<T extends { requiredCapabilities: Capability[] }>(
  items: T[],
  userCapabilities: Capability[]
): T[] {
  return items.filter(item => 
    hasAnyCapability(userCapabilities, item.requiredCapabilities)
  );
}

/**
 * Page access configuration
 */
export const PAGE_ACCESS_CONFIG: Record<string, Capability[]> = {
  '/dashboard': [], // All authenticated users can access dashboard (content varies by role)
  
  // Super Admin only
  '/admin/organizations': ['organizations:read'],
  '/admin/users': ['users:read'],
  '/admin/system': ['system:health'],
  '/admin/audit': ['system:audit'],
  '/admin/features': ['system:features'],
  '/admin/integrations': ['system:integrations'],
  
  // Organization-level pages (Owner + Super Admin)
  '/properties': ['org:properties:read', 'property:read'],
  '/properties/add': ['org:properties:write'],
  '/units': ['org:units:read', 'property:units:read'],
  '/tenants': ['org:tenants:read', 'property:tenants:read'],
  '/leases': ['org:leases:read', 'property:leases:read'],
  '/maintenance': ['org:maintenance:read', 'property:maintenance:read', 'self:maintenance:read', 'vendor:jobs:read'],
  '/payments': ['org:payments:read', 'property:payments:read', 'self:payments:read'],
  '/documents': ['org:documents:read', 'property:documents:read', 'self:documents:read', 'vendor:docs:read'],
  '/analytics': ['org:analytics:read'],
  '/vendors': ['org:vendors:read'],
  '/team': ['org:team:read'],
  
  // Self-service pages (Tenants)
  '/my-lease': ['self:lease:read'],
  '/my-payments': ['self:payments:read'],
  '/my-maintenance': ['self:maintenance:read'],
  '/my-documents': ['self:documents:read'],
  
  // Vendor pages
  '/vendor/jobs': ['vendor:jobs:read'],
  '/vendor/schedule': ['vendor:schedule:read'],
  '/vendor/invoices': ['vendor:invoices:read'],
  '/vendor/docs': ['vendor:docs:read'],
  
  // Settings (all users can access their own profile)
  '/settings': ['self:profile:read', 'org:admin'],
};

/**
 * Check if user can access a specific page
 */
export function canAccessPage(path: string, userCapabilities: Capability[]): boolean {
  const requiredCapabilities = PAGE_ACCESS_CONFIG[path];
  if (!requiredCapabilities) {
    return true; // Page not in config, allow access
  }
  
  return hasAnyCapability(userCapabilities, requiredCapabilities);
}

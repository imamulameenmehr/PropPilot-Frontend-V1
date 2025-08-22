import { 
  Home, 
  Building2, 
  UserCheck, 
  Users, 
  FileText, 
  Wrench, 
  DollarSign, 
  BarChart3, 
  File, 
  MessageCircle, 
  Settings,
  Crown,
  Shield,
  Activity,
  Database,
  Zap,
  Calendar,
  Receipt,
  HardHat,
  Briefcase
} from 'lucide-react';
import { NavigationItem } from '@/types';

/**
 * Navigation configuration for different user roles
 * Each navigation item specifies required capabilities for access
 */
export const NAVIGATION_CONFIG: NavigationItem[] = [
  // Dashboard - All authenticated users can access (content varies by role)
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: Home,
    requiredCapabilities: [], // All users can access dashboard
  },

  // Super Admin Navigation
  {
    id: 'admin-organizations',
    label: 'Organizations',
    href: '/admin/organizations',
    icon: Building2,
    requiredCapabilities: ['organizations:read'],
  },
  {
    id: 'admin-users',
    label: 'Users & Roles',
    href: '/admin/users',
    icon: Shield,
    requiredCapabilities: ['users:read'],
  },
  {
    id: 'admin-system',
    label: 'System Health',
    href: '/admin/system',
    icon: Activity,
    requiredCapabilities: ['system:health'],
  },
  {
    id: 'admin-audit',
    label: 'Audit Logs',
    href: '/admin/audit',
    icon: Database,
    requiredCapabilities: ['system:audit'],
  },
  {
    id: 'admin-features',
    label: 'Feature Flags',
    href: '/admin/features',
    icon: Zap,
    requiredCapabilities: ['system:features'],
  },
  {
    id: 'admin-integrations',
    label: 'Integrations',
    href: '/admin/integrations',
    icon: Briefcase,
    requiredCapabilities: ['system:integrations'],
  },

  // Organization-level Navigation (Owner + Manager + some for Tenants)
  {
    id: 'properties',
    label: 'Properties',
    href: '/properties',
    icon: Building2,
    requiredCapabilities: ['org:properties:read', 'property:read'],
  },
  {
    id: 'units',
    label: 'Units',
    href: '/units',
    icon: UserCheck,
    requiredCapabilities: ['org:units:read', 'property:units:read'],
  },
  {
    id: 'tenants',
    label: 'Tenants',
    href: '/tenants',
    icon: Users,
    requiredCapabilities: ['org:tenants:read', 'property:tenants:read'],
  },
  {
    id: 'leases',
    label: 'Leases',
    href: '/leases',
    icon: FileText,
    requiredCapabilities: ['org:leases:read', 'property:leases:read', 'self:lease:read'],
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    href: '/maintenance',
    icon: Wrench,
    requiredCapabilities: ['org:maintenance:read', 'property:maintenance:read', 'self:maintenance:read', 'vendor:jobs:read'],
  },
  {
    id: 'payments',
    label: 'Payments',
    href: '/payments',
    icon: DollarSign,
    requiredCapabilities: ['org:payments:read', 'property:payments:read', 'self:payments:read'],
  },
  {
    id: 'documents',
    label: 'Documents',
    href: '/documents',
    icon: File,
    requiredCapabilities: ['org:documents:read', 'property:documents:read', 'self:documents:read', 'vendor:docs:read'],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    requiredCapabilities: ['org:analytics:read'],
  },
  {
    id: 'vendors',
    label: 'Vendors',
    href: '/vendors',
    icon: HardHat,
    requiredCapabilities: ['org:vendors:read'],
  },
  {
    id: 'team',
    label: 'Team',
    href: '/team',
    icon: Users,
    requiredCapabilities: ['user:list', 'user:read'],
  },

  // Vendor-specific Navigation
  {
    id: 'vendor-jobs',
    label: 'My Jobs',
    href: '/vendor/jobs',
    icon: Wrench,
    requiredCapabilities: ['vendor:jobs:read'],
  },
  {
    id: 'vendor-schedule',
    label: 'Schedule',
    href: '/vendor/schedule',
    icon: Calendar,
    requiredCapabilities: ['vendor:schedule:read'],
  },
  {
    id: 'vendor-invoices',
    label: 'Invoices',
    href: '/vendor/invoices',
    icon: Receipt,
    requiredCapabilities: ['vendor:invoices:read'],
  },

  // Tenant-specific Navigation
  {
    id: 'my-lease',
    label: 'My Lease',
    href: '/my-lease',
    icon: FileText,
    requiredCapabilities: ['self:lease:read'],
  },
  {
    id: 'my-payments',
    label: 'My Payments',
    href: '/my-payments',
    icon: DollarSign,
    requiredCapabilities: ['self:payments:read'],
  },
  {
    id: 'my-maintenance',
    label: 'My Requests',
    href: '/my-maintenance',
    icon: Wrench,
    requiredCapabilities: ['self:maintenance:read'],
  },

  // Messages - All roles except super admin
  {
    id: 'messages',
    label: 'Messages',
    href: '/messages',
    icon: MessageCircle,
    requiredCapabilities: ['org:read', 'property:read', 'self:profile:read', 'vendor:profile:read'],
  },

  // Settings - All users can access their profile
  {
    id: 'settings',
    label: 'Settings',
    href: '/settings',
    icon: Settings,
    requiredCapabilities: ['self:profile:read', 'org:admin'],
  },

  // AI Assistant - All authenticated users
  {
    id: 'ai-assistant',
    label: 'AI Assistant',
    href: '/ai-assistant',
    icon: Briefcase,
    requiredCapabilities: [], // All authenticated users
  },
];

/**
 * Get role-specific navigation items
 */
export function getRoleNavigation(userCapabilities: string[]): NavigationItem[] {
  return NAVIGATION_CONFIG.filter(item => {
    if (item.requiredCapabilities.length === 0) {
      return true; // No capabilities required, show to all
    }
    
    // User needs at least one of the required capabilities
    return item.requiredCapabilities.some(cap => userCapabilities.includes(cap));
  });
}

/**
 * Get navigation sections for better organization
 */
export function getNavigationSections(userCapabilities: string[]) {
  const navigation = getRoleNavigation(userCapabilities);
  
  const sections = {
    main: [] as NavigationItem[],
    admin: [] as NavigationItem[],
    vendor: [] as NavigationItem[],
    tenant: [] as NavigationItem[],
    tools: [] as NavigationItem[],
  };
  
  navigation.forEach(item => {
    if (item.id.startsWith('admin-')) {
      sections.admin.push(item);
    } else if (item.id.startsWith('vendor-')) {
      sections.vendor.push(item);
    } else if (item.id.startsWith('my-')) {
      sections.tenant.push(item);
    } else if (['ai-assistant', 'messages', 'settings'].includes(item.id)) {
      sections.tools.push(item);
    } else {
      sections.main.push(item);
    }
  });
  
  return sections;
}

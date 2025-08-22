'use client';

import React from 'react';
import { Capability } from '@/types';
import { useSession } from '../session/SessionProvider';

interface RequireCapabilityProps {
  capabilities: Capability | Capability[];
  mode?: 'any' | 'all'; // 'any' = user needs any of the capabilities, 'all' = user needs all capabilities
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Component that conditionally renders children based on user capabilities
 */
export function RequireCapability({
  capabilities,
  mode = 'any',
  fallback = null,
  children,
}: RequireCapabilityProps) {
  const { sessionData, canAny, canAll } = useSession();

  // If session is not loaded yet, show fallback
  if (!sessionData) {
    return <>{fallback}</>;
  }

  const capsArray = Array.isArray(capabilities) ? capabilities : [capabilities];
  
  let hasAccess = false;
  
  if (mode === 'all') {
    hasAccess = canAll(capsArray);
  } else {
    hasAccess = canAny(capsArray);
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

interface ConditionalRenderProps {
  condition: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Simple conditional render component
 */
export function ConditionalRender({ condition, fallback = null, children }: ConditionalRenderProps) {
  return condition ? <>{children}</> : <>{fallback}</>;
}

// Convenience components for common capability checks
export function RequireOrgAccess({ children, fallback }: Omit<RequireCapabilityProps, 'capabilities'>) {
  return (
    <RequireCapability capabilities={['org:read']} fallback={fallback}>
      {children}
    </RequireCapability>
  );
}

export function RequireAdminAccess({ children, fallback }: Omit<RequireCapabilityProps, 'capabilities'>) {
  return (
    <RequireCapability capabilities={['org:admin', 'platform:read']} fallback={fallback}>
      {children}
    </RequireCapability>
  );
}

export function RequirePropertyAccess({ children, fallback }: Omit<RequireCapabilityProps, 'capabilities'>) {
  return (
    <RequireCapability capabilities={['org:properties:read', 'property:read']} fallback={fallback}>
      {children}
    </RequireCapability>
  );
}

export function RequireMaintenanceAccess({ children, fallback }: Omit<RequireCapabilityProps, 'capabilities'>) {
  return (
    <RequireCapability 
      capabilities={['org:maintenance:read', 'property:maintenance:read', 'self:maintenance:read', 'vendor:jobs:read']} 
      fallback={fallback}
    >
      {children}
    </RequireCapability>
  );
}

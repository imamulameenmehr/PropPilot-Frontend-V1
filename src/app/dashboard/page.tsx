'use client';

import React from 'react';
import { useSession } from '@/lib/session/SessionProvider';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { StatsStrip } from '@/components/dashboard/stats-strip';
import { QuickStatsChart } from '@/components/dashboard/quick-stats-chart';
import { PopularUnits } from '@/components/dashboard/popular-units';
import { MyUnits } from '@/components/dashboard/my-units';
import { BuildingCondition } from '@/components/dashboard/building-condition';
import { SuperAdminDashboard } from '@/components/dashboard/role-dashboards/SuperAdminDashboard';
import { OwnerDashboard } from '@/components/dashboard/role-dashboards/OwnerDashboard';
import { ManagerDashboard } from '@/components/dashboard/role-dashboards/ManagerDashboard';
import { TenantDashboard } from '@/components/dashboard/role-dashboards/TenantDashboard';
import { VendorDashboard } from '@/components/dashboard/role-dashboards/VendorDashboard';

export default function DashboardPage() {
  const { sessionData, isLoading, can } = useSession();

  // Loading state - handled by SessionProvider routing
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <h2 className="mt-4 text-xl font-semibold text-neutral-700">Loading Dashboard...</h2>
        </div>
      </div>
    );
  }

  // No session - will be handled by SessionProvider routing
  if (!sessionData) {
    return null;
  }

  // Render role-specific dashboard content
  const renderDashboardContent = () => {
    if (can('platform:read')) {
      // Super Admin Dashboard
      return <SuperAdminDashboard />;
    } else if (can('org:read')) {
      // Owner Dashboard
      return <OwnerDashboard />;
    } else if (can('property:read')) {
      // Manager Dashboard
      return <ManagerDashboard />;
    } else if (can('self:lease:read')) {
      // Tenant Dashboard
      return <TenantDashboard />;
    } else if (can('vendor:jobs:read')) {
      // Vendor Dashboard
      return <VendorDashboard />;
    } else {
      // Fallback to original dashboard for users without specific roles
      return (
        <div className="space-y-4 sm:space-y-6">
          {/* Row 1: Stats Strip */}
          <div className="grid grid-cols-12 gap-4 sm:gap-6">
            <StatsStrip />
          </div>

          {/* Row 2: Quick Stats Chart + Popular Units */}
          <div className="grid grid-cols-12 gap-4 sm:gap-6">
            {/* Quick Stats - Full width on mobile, 8 cols on desktop */}
            <div className="col-span-12 lg:col-span-8">
              <QuickStatsChart />
            </div>
            
            {/* Popular Units - Full width on mobile, 4 cols on desktop */}
            <div className="col-span-12 lg:col-span-4">
              <PopularUnits />
            </div>
          </div>

          {/* Row 3: My Units + Building Condition */}
          <div className="grid grid-cols-12 gap-4 sm:gap-6">
            {/* My Units - Full width on mobile, 8 cols on desktop */}
            <div className="col-span-12 lg:col-span-8">
              <MyUnits />
            </div>
            
            {/* Building Condition - Full width on mobile, 4 cols on desktop */}
            <div className="col-span-12 lg:col-span-4">
              <BuildingCondition />
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <DashboardLayout
      title="Dashboard"
      currentPath="/dashboard"
    >
      {renderDashboardContent()}
    </DashboardLayout>
  );
}
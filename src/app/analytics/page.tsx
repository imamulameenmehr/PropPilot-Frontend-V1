'use client';

import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard';

export default function AnalyticsPage() {
  return (
    <DashboardLayout title="Analytics">
      <AnalyticsDashboard />
    </DashboardLayout>
  );
}
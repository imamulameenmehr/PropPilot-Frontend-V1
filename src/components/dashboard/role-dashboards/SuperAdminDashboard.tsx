'use client';

import React from 'react';
import { RequireCapability } from '@/lib/rbac/RequireCapability';
import { useSession } from '@/lib/session/SessionProvider';

import { CardShell } from '@/components/ui/card-shell';
import { KpiMetric } from '@/components/ui/kpi-metric';
import { Building2, Users, DollarSign, Wrench, Activity, AlertTriangle, TrendingUp, Clock } from 'lucide-react';

/**
 * Super Admin Dashboard - Platform-wide overview
 * Based on specs: Tenants on platform | Active orgs | MTD payments volume | Open maintenance
 */
export function SuperAdminDashboard() {
  const { sessionData } = useSession();

  return (
    <RequireCapability capabilities={['platform:read']}>
      <div className="space-y-6">
        {/* Platform KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <KpiMetric
            label="Total Tenants"
            value="2,847"
            delta={{ value: 12, type: 'increase' }}
            icon={<Users className="w-6 h-6" />}
          />
          <KpiMetric
            label="Active Organizations"
            value="156"
            delta={{ value: 8, type: 'increase' }}
            icon={<Building2 className="w-6 h-6" />}
          />
          <KpiMetric
            label="MTD Payments Volume"
            value="$847,291"
            delta={{ value: 15, type: 'increase' }}
            icon={<DollarSign className="w-6 h-6" />}
          />
          <KpiMetric
            label="Open Maintenance"
            value="1,234"
            delta={{ value: 5, type: 'decrease' }}
            icon={<Wrench className="w-6 h-6" />}
          />
        </div>

        {/* Platform Health & Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Health */}
          <CardShell title="System Health" className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium">API Uptime</span>
                </div>
                <span className="text-sm font-semibold text-green-600">99.97%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-blue-500" />
                  <span className="text-sm font-medium">Response Time</span>
                </div>
                <span className="text-sm font-semibold">142ms</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                  <span className="text-sm font-medium">Error Rate</span>
                </div>
                <span className="text-sm font-semibold text-yellow-600">0.03%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                  <span className="text-sm font-medium">Queue Depth</span>
                </div>
                <span className="text-sm font-semibold">24</span>
              </div>
            </div>
          </CardShell>

          {/* Top Organizations */}
          <CardShell title="Top Organizations" className="p-6">
            <div className="space-y-4">
              {[
                { name: "Metro Properties LLC", plan: "Enterprise", mrr: "$2,890", properties: 45 },
                { name: "Sunrise Holdings", plan: "Professional", mrr: "$1,240", properties: 28 },
                { name: "Urban Living Co", plan: "Professional", mrr: "$980", properties: 19 },
                { name: "Coastal Rentals", plan: "Professional", mrr: "$760", properties: 15 },
              ].map((org, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{org.name}</p>
                    <p className="text-sm text-gray-500">{org.properties} properties • {org.plan}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{org.mrr}</p>
                    <p className="text-sm text-gray-500">MRR</p>
                  </div>
                </div>
              ))}
            </div>
          </CardShell>
        </div>

        {/* AI Insights Section */}
        <CardShell title="AI Platform Insights" className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Revenue Forecast</h4>
              <p className="text-sm text-blue-800 mb-3">
                Platform revenue projected to reach $1.2M next quarter based on current growth trends.
              </p>
              <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                View Full Analysis →
              </button>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-semibold text-yellow-900 mb-2">Churn Risk Alert</h4>
              <p className="text-sm text-yellow-800 mb-3">
                12 organizations showing signs of potential churn. Recommend outreach campaign.
              </p>
              <button className="text-yellow-600 text-sm font-medium hover:text-yellow-700">
                Review At-Risk Orgs →
              </button>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">Growth Opportunity</h4>
              <p className="text-sm text-green-800 mb-3">
                High-value prospects identified in 3 new markets. Consider expansion strategy.
              </p>
              <button className="text-green-600 text-sm font-medium hover:text-green-700">
                Explore Markets →
              </button>
            </div>
          </div>
        </CardShell>

        {/* Recent Platform Activity */}
        <CardShell title="Recent Platform Activity" className="p-6">
          <div className="space-y-4">
            {[
              { action: "New organization registered", details: "Skyline Properties - Enterprise plan", time: "2 minutes ago", type: "success" },
              { action: "Payment processing spike", details: "15% increase in transaction volume", time: "1 hour ago", type: "info" },
              { action: "System maintenance completed", details: "Database optimization finished", time: "3 hours ago", type: "success" },
              { action: "API rate limit warning", details: "Organization 'Metro Properties' approaching limits", time: "5 hours ago", type: "warning" },
            ].map((activity, index) => (
              <div key={index} className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
                <div className={`w-3 h-3 rounded-full mt-1 ${
                  activity.type === 'success' ? 'bg-green-500' :
                  activity.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.details}</p>
                </div>
                <span className="text-xs text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardShell>
      </div>
    </RequireCapability>
  );
}

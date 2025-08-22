'use client';

import React from 'react';
import { RequireCapability } from '@/lib/rbac/RequireCapability';
import { useSession } from '@/lib/session/SessionProvider';
import { CardShell } from '@/components/ui/card-shell';
import { KpiMetric } from '@/components/ui/kpi-metric';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Building2, Users, DollarSign, Wrench, Calendar, AlertCircle, TrendingUp, FileText } from 'lucide-react';

/**
 * Property Owner Dashboard - Organization-scoped view
 * Based on specs: Occupancy %, MTD rent collected, Open tickets, Leases expiring
 */
export function OwnerDashboard() {
  const { sessionData } = useSession();

  return (
    <RequireCapability capabilities={['org:read']}>
      <div className="space-y-6">
        {/* Organization KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <KpiMetric
            label="Occupancy Rate"
            value="92.5%"
            delta={{ value: 2.1, type: 'increase' }}
            icon={<Building2 className="w-6 h-6" />}
          />
          <KpiMetric
            label="MTD Rent Collected"
            value="$847,291"
            delta={{ value: 8.5, type: 'increase' }}
            icon={<DollarSign className="w-6 h-6" />}
          />
          <KpiMetric
            label="Open Tickets"
            value="23"
            delta={{ value: 12, type: 'decrease' }}
            icon={<Wrench className="w-6 h-6" />}
          />
          <KpiMetric
            label="Leases Expiring"
            value="8"
            delta={{ value: 0, type: 'neutral' }}
            icon={<Calendar className="w-6 h-6" />}
          />
        </div>

        {/* Collections & Renewals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* A/R Aging */}
          <CardShell title="Collections A/R Aging" className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Current (0-30 days)</span>
                <span className="font-semibold text-green-600">$12,450</span>
              </div>
              <div className="w-full bg-green-100 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">31-60 days</span>
                <span className="font-semibold text-yellow-600">$3,280</span>
              </div>
              <div className="w-full bg-yellow-100 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '22%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">61-90 days</span>
                <span className="font-semibold text-orange-600">$1,120</span>
              </div>
              <div className="w-full bg-orange-100 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full" style={{ width: '8%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">90+ days</span>
                <span className="font-semibold text-red-600">$890</span>
              </div>
              <div className="w-full bg-red-100 rounded-full h-2">
                <div className="bg-red-500 h-2 rounded-full" style={{ width: '5%' }}></div>
              </div>
              
              <div className="flex gap-2 mt-4">
                <button className="flex-1 bg-blue-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-blue-700">
                  Record Payment
                </button>
                <button className="flex-1 bg-gray-100 text-gray-700 text-sm py-2 px-3 rounded-lg hover:bg-gray-200">
                  Send Reminder
                </button>
              </div>
            </div>
          </CardShell>

          {/* Renewal Queue */}
          <CardShell title="Renewals Queue" className="p-6">
            <div className="space-y-4">
              {[
                { unit: "Apt 12A - Sunset Plaza", tenant: "John Smith", expires: "Feb 28, 2024", status: "pending" },
                { unit: "Unit 5B - Metro Heights", tenant: "Sarah Johnson", expires: "Mar 15, 2024", status: "signed" },
                { unit: "Apt 3C - Urban Living", tenant: "Mike Davis", expires: "Mar 22, 2024", status: "pending" },
                { unit: "Suite 7A - Downtown", tenant: "Lisa Chen", expires: "Apr 5, 2024", status: "draft" },
              ].map((lease, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{lease.unit}</p>
                    <p className="text-sm text-gray-500">{lease.tenant} • Expires {lease.expires}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      lease.status === 'signed' ? 'bg-green-100 text-green-700' :
                      lease.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {lease.status}
                    </span>
                    <button className="text-blue-600 text-sm hover:text-blue-700">
                      View
                    </button>
                  </div>
                </div>
              ))}
              <button className="w-full bg-blue-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-blue-700 mt-4">
                Create DocuSign Renewal
              </button>
            </div>
          </CardShell>
        </div>

        {/* Maintenance Heatmap & AI Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Maintenance by Property */}
          <CardShell title="Maintenance Heatmap" className="p-6">
            <div className="space-y-4">
              {[
                { property: "Sunset Plaza", total: 8, urgent: 2, inProgress: 3, completed: 3 },
                { property: "Metro Heights", total: 5, urgent: 0, inProgress: 2, completed: 3 },
                { property: "Urban Living", total: 6, urgent: 1, inProgress: 1, completed: 4 },
                { property: "Downtown Suites", total: 4, urgent: 0, inProgress: 1, completed: 3 },
              ].map((property, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">{property.property}</span>
                    <span className="text-sm text-gray-500">{property.total} total</span>
                  </div>
                  <div className="flex gap-1">
                    <div className="flex-1 bg-red-100 text-red-800 text-xs px-2 py-1 rounded text-center">
                      {property.urgent} Urgent
                    </div>
                    <div className="flex-1 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded text-center">
                      {property.inProgress} Active
                    </div>
                    <div className="flex-1 bg-green-100 text-green-800 text-xs px-2 py-1 rounded text-center">
                      {property.completed} Done
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardShell>

          {/* AI Delinquency Risk */}
          <CardShell title="AI Delinquency Risk" className="p-6">
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-900">High Risk (3 tenants)</h4>
                    <p className="text-sm text-red-800 mb-2">
                      Payment history indicates 85% likelihood of default within 30 days
                    </p>
                    <button className="text-red-600 text-sm font-medium hover:text-red-700">
                      Contact Now →
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-yellow-900">Medium Risk (7 tenants)</h4>
                    <p className="text-sm text-yellow-800 mb-2">
                      Slight payment delays, monitor closely for patterns
                    </p>
                    <button className="text-yellow-600 text-sm font-medium hover:text-yellow-700">
                      Send Reminder →
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900">AI Suggestion</h4>
                    <p className="text-sm text-blue-800 mb-2">
                      Schedule maintenance at Sunset Plaza to prevent occupancy loss
                    </p>
                    <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                      Schedule Now →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </CardShell>
        </div>

        {/* Quick Actions */}
        <CardShell title="Quick Actions" className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <Building2 className="w-8 h-8 text-blue-600 mb-2" />
              <span className="text-sm font-medium text-blue-900">Add Property</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
              <Users className="w-8 h-8 text-green-600 mb-2" />
              <span className="text-sm font-medium text-green-900">Invite Manager</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
              <DollarSign className="w-8 h-8 text-purple-600 mb-2" />
              <span className="text-sm font-medium text-purple-900">Configure Payments</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
              <Wrench className="w-8 h-8 text-orange-600 mb-2" />
              <span className="text-sm font-medium text-orange-900">Invite Vendor</span>
            </button>
          </div>
        </CardShell>
      </div>
    </RequireCapability>
  );
}

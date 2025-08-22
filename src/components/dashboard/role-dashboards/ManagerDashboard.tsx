'use client';

import React from 'react';
import { RequireCapability } from '@/lib/rbac/RequireCapability';
import { useSession } from '@/lib/session/SessionProvider';
import { CardShell } from '@/components/ui/card-shell';
import { KpiMetric } from '@/components/ui/kpi-metric';
import { Building2, Users, DollarSign, Wrench, Calendar, AlertCircle, Clock, FileText } from 'lucide-react';

/**
 * Manager Dashboard - Property-scoped view
 * Based on specs: Occupancy% (assigned), MTD rent collected (view), Open tickets, Leases expiring 30/60/90
 */
export function ManagerDashboard() {
  const { sessionData } = useSession();

  return (
    <RequireCapability capabilities={['property:read']}>
      <div className="space-y-6">
        {/* Property KPIs - Scoped to assigned properties */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <KpiMetric
            label="Occupancy Rate"
            value="89.2%"
            delta={{ value: 1.8, type: 'increase' }}
            icon={<Building2 className="w-6 h-6" />}
          />
          <KpiMetric
            label="MTD Rent Collected"
            value="$234,580"
            delta={{ value: 4.2, type: 'increase' }}
            icon={<DollarSign className="w-6 h-6" />}
          />
          <KpiMetric
            label="Open Tickets"
            value="14"
            delta={{ value: 8, type: 'decrease' }}
            icon={<Wrench className="w-6 h-6" />}
          />
          <KpiMetric
            label="Leases Expiring"
            value="6"
            delta={{ value: 0, type: 'neutral' }}
            icon={<Calendar className="w-6 h-6" />}
          />
        </div>

        {/* Manager Actions & Intelligence */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* A/R Aging with Actions */}
          <CardShell title="A/R Aging & Collections" className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Current (0-30 days)</span>
                <span className="font-semibold text-green-600">$8,420</span>
              </div>
              <div className="w-full bg-green-100 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '78%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">31-60 days</span>
                <span className="font-semibold text-yellow-600">$2,140</span>
              </div>
              <div className="w-full bg-yellow-100 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '18%' }}></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">61+ days</span>
                <span className="font-semibold text-red-600">$580</span>
              </div>
              <div className="w-full bg-red-100 rounded-full h-2">
                <div className="bg-red-500 h-2 rounded-full" style={{ width: '4%' }}></div>
              </div>
              
              <div className="flex gap-2 mt-4">
                <button className="flex-1 bg-blue-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-blue-700">
                  Send Reminder
                </button>
                <button className="flex-1 bg-gray-100 text-gray-700 text-sm py-2 px-3 rounded-lg hover:bg-gray-200">
                  Record Payment
                </button>
              </div>
            </div>
          </CardShell>

          {/* AI Delinquency Intelligence */}
          <CardShell title="AI Delinquency Intelligence" className="p-6">
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-900">High Risk (2 tenants)</h4>
                    <p className="text-sm text-red-800 mb-2">
                      Apt 4B, Unit 12A showing payment pattern concerns
                    </p>
                    <button className="text-red-600 text-sm font-medium hover:text-red-700">
                      Contact Tenants →
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-yellow-900">Schedule Maintenance</h4>
                    <p className="text-sm text-yellow-800 mb-2">
                      Metro Heights needs HVAC inspection to prevent issues
                    </p>
                    <button className="text-yellow-600 text-sm font-medium hover:text-yellow-700">
                      Assign Vendor →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </CardShell>
        </div>

        {/* Maintenance & Renewals Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Maintenance Board */}
          <CardShell title="Maintenance Management" className="p-6">
            <div className="space-y-4">
              {[
                { id: "MT-001", unit: "Apt 3B", category: "HVAC", priority: "High", status: "open", sla: "2 hours", vendor: "Unassigned" },
                { id: "MT-002", unit: "Unit 7A", category: "Plumbing", priority: "Medium", status: "in-progress", sla: "1 day", vendor: "PlumbPro" },
                { id: "MT-003", unit: "Apt 1C", category: "Electrical", priority: "Low", status: "scheduled", sla: "3 days", vendor: "ElectriCorp" },
              ].map((ticket, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{ticket.id}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        ticket.priority === 'High' ? 'bg-red-100 text-red-700' :
                        ticket.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{ticket.unit} • {ticket.category}</p>
                    <p className="text-xs text-gray-500">SLA: {ticket.sla} • {ticket.vendor}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      ticket.status === 'open' ? 'bg-red-100 text-red-700' :
                      ticket.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {ticket.status}
                    </span>
                    <button className="text-blue-600 text-sm hover:text-blue-700">
                      Assign
                    </button>
                  </div>
                </div>
              ))}
              <button className="w-full bg-orange-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-orange-700 mt-4">
                Create Maintenance Request
              </button>
            </div>
          </CardShell>

          {/* Renewals Queue */}
          <CardShell title="Lease Renewals Queue" className="p-6">
            <div className="space-y-4">
              {[
                { unit: "Apt 8B - Metro Heights", tenant: "Sarah Wilson", expires: "Mar 15, 2024", status: "pending", daysLeft: 45 },
                { unit: "Unit 3A - Downtown", tenant: "James Miller", expires: "Apr 2, 2024", status: "draft", daysLeft: 63 },
                { unit: "Apt 5C - Metro Heights", tenant: "Lisa Garcia", expires: "Apr 18, 2024", status: "pending", daysLeft: 79 },
              ].map((lease, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{lease.unit}</p>
                    <p className="text-sm text-gray-500">{lease.tenant}</p>
                    <p className="text-xs text-gray-500">Expires {lease.expires} • {lease.daysLeft} days</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      lease.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {lease.status}
                    </span>
                    <button className="text-blue-600 text-sm hover:text-blue-700">
                      Create
                    </button>
                  </div>
                </div>
              ))}
              <button className="w-full bg-green-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-green-700 mt-4">
                Approve All Renewals
              </button>
            </div>
          </CardShell>
        </div>

        {/* Quick Manager Actions */}
        <CardShell title="Quick Actions" className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <Users className="w-8 h-8 text-blue-600 mb-2" />
              <span className="text-sm font-medium text-blue-900">Add Tenant</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
              <FileText className="w-8 h-8 text-green-600 mb-2" />
              <span className="text-sm font-medium text-green-900">Create Lease</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
              <Wrench className="w-8 h-8 text-orange-600 mb-2" />
              <span className="text-sm font-medium text-orange-900">Assign Vendor</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
              <DollarSign className="w-8 h-8 text-purple-600 mb-2" />
              <span className="text-sm font-medium text-purple-900">Send Reminder</span>
            </button>
          </div>
        </CardShell>

        {/* Property Overview */}
        <CardShell title="Assigned Properties Overview" className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: "Metro Heights", units: 24, occupied: 22, maintenance: 3, rent: "$48,600" },
              { name: "Downtown Suites", units: 18, occupied: 16, maintenance: 1, rent: "$52,800" },
            ].map((property, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">{property.name}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Occupancy</span>
                    <span className="font-medium">{property.occupied}/{property.units} units</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Maintenance</span>
                    <span className="font-medium">{property.maintenance} open</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Monthly Rent</span>
                    <span className="font-medium text-green-600">{property.rent}</span>
                  </div>
                </div>
                <button className="w-full mt-3 bg-blue-600 text-white text-xs py-2 rounded-lg hover:bg-blue-700">
                  View Details
                </button>
              </div>
            ))}
          </div>
        </CardShell>
      </div>
    </RequireCapability>
  );
}

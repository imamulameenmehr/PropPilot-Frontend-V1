'use client';

import React from 'react';
import { RequireCapability } from '@/lib/rbac/RequireCapability';
import { useSession } from '@/lib/session/SessionProvider';
import { CardShell } from '@/components/ui/card-shell';
import { KpiMetric } from '@/components/ui/kpi-metric';
import { Home, DollarSign, Wrench, Calendar, CreditCard, FileText, AlertCircle, CheckCircle, Clock } from 'lucide-react';

/**
 * Tenant Dashboard - Self-scoped view
 * Based on specs: Next rent due date/amount, Outstanding balance, Open tickets, Lease end in days
 */
export function TenantDashboard() {
  const { sessionData } = useSession();

  return (
    <RequireCapability capabilities={['self:lease:read']}>
      <div className="space-y-6">
        {/* Tenant KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <KpiMetric
            label="Next Rent Due"
            value="Mar 1"
            delta={{ value: 0, type: 'neutral' }}
            icon={<Calendar className="w-6 h-6" />}
          />
          <KpiMetric
            label="Rent Amount"
            value="$2,150"
            delta={{ value: 0, type: 'neutral' }}
            icon={<DollarSign className="w-6 h-6" />}
          />
          <KpiMetric
            label="Outstanding Balance"
            value="$0"
            delta={{ value: 0, type: 'neutral' }}
            icon={<CreditCard className="w-6 h-6" />}
          />
          <KpiMetric
            label="Lease Ends In"
            value="245 days"
            delta={{ value: 0, type: 'neutral' }}
            icon={<Home className="w-6 h-6" />}
          />
        </div>

        {/* Payment Timeline & Maintenance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Timeline */}
          <CardShell title="Payment Timeline" className="p-6">
            <div className="space-y-4">
              {[
                { date: "Feb 1, 2024", amount: "$2,150", status: "paid", method: "Auto-pay", type: "rent" },
                { date: "Jan 1, 2024", amount: "$2,150", status: "paid", method: "Bank Transfer", type: "rent" },
                { date: "Dec 1, 2023", amount: "$2,150", status: "paid", method: "Auto-pay", type: "rent" },
                { date: "Nov 15, 2023", amount: "$25", status: "paid", method: "Credit Card", type: "late-fee" },
              ].map((payment, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="font-medium text-gray-900">{payment.date}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        payment.type === 'rent' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {payment.type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{payment.method}</p>
                  </div>
                  <span className="font-semibold text-gray-900">{payment.amount}</span>
                </div>
              ))}
              <button className="w-full bg-blue-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-blue-700 mt-4">
                Pay Next Rent Early
              </button>
            </div>
          </CardShell>

          {/* Maintenance Requests */}
          <CardShell title="My Maintenance Requests" className="p-6">
            <div className="space-y-4">
              {[
                { id: "MT-024", issue: "Kitchen faucet dripping", status: "completed", date: "Feb 10", vendor: "PlumbPro" },
                { id: "MT-023", issue: "Bathroom light flickering", status: "in-progress", date: "Feb 8", vendor: "ElectriCorp" },
                { id: "MT-022", issue: "AC making noise", status: "scheduled", date: "Feb 5", vendor: "HVAC Masters" },
              ].map((request, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="flex items-center gap-2">
                      {request.status === 'completed' ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : request.status === 'in-progress' ? (
                        <Clock className="w-4 h-4 text-blue-500" />
                      ) : (
                        <Calendar className="w-4 h-4 text-yellow-500" />
                      )}
                      <span className="font-medium text-gray-900">{request.id}</span>
                    </div>
                    <p className="text-sm text-gray-600">{request.issue}</p>
                    <p className="text-xs text-gray-500">Submitted {request.date} • {request.vendor}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    request.status === 'completed' ? 'bg-green-100 text-green-700' :
                    request.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {request.status}
                  </span>
                </div>
              ))}
              <button className="w-full bg-orange-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-orange-700 mt-4">
                Create New Request
              </button>
            </div>
          </CardShell>
        </div>

        {/* Lease Summary & AI Assistant */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lease Summary */}
          <CardShell title="My Lease Summary" className="p-6">
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Unit 12A - Metro Heights</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700">Lease Term</span>
                    <span className="font-medium">Mar 1, 2023 - Feb 28, 2024</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Monthly Rent</span>
                    <span className="font-medium">$2,150</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Security Deposit</span>
                    <span className="font-medium">$2,150</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Renewal Status</span>
                    <span className="font-medium text-green-600">Auto-Renew Enabled</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <button className="bg-blue-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-blue-700">
                  Download Lease
                </button>
                <button className="bg-gray-100 text-gray-700 text-sm py-2 px-3 rounded-lg hover:bg-gray-200">
                  Renewal Options
                </button>
              </div>
            </div>
          </CardShell>

          {/* AI Panel */}
          <CardShell title="AI Assistant" className="p-6">
            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-900">Payment On Track</h4>
                    <p className="text-sm text-green-800 mb-2">
                      You're ahead of schedule! Your next payment isn't due for 8 days.
                    </p>
                    <button className="text-green-600 text-sm font-medium hover:text-green-700">
                      View Payment History →
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900">Renewal Reminder</h4>
                    <p className="text-sm text-blue-800 mb-2">
                      Your lease expires in 8 months. Consider early renewal for better rates.
                    </p>
                    <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                      Start Renewal Process →
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-yellow-900">Maintenance Update</h4>
                    <p className="text-sm text-yellow-800 mb-2">
                      Your bathroom light repair is scheduled for tomorrow 2-4 PM.
                    </p>
                    <button className="text-yellow-600 text-sm font-medium hover:text-yellow-700">
                      Track Progress →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </CardShell>
        </div>

        {/* Documents & Communications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Documents */}
          <CardShell title="My Documents" className="p-6">
            <div className="space-y-3">
              {[
                { name: "Lease Agreement 2023.pdf", type: "lease", date: "Mar 1, 2023", size: "2.4 MB" },
                { name: "Renter's Insurance Policy.pdf", type: "insurance", date: "Mar 1, 2023", size: "1.8 MB" },
                { name: "Move-in Checklist.pdf", type: "checklist", date: "Mar 1, 2023", size: "856 KB" },
                { name: "Payment Receipt - Feb 2024.pdf", type: "receipt", date: "Feb 1, 2024", size: "124 KB" },
              ].map((doc, index) => (
                <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{doc.name}</p>
                      <p className="text-xs text-gray-500">{doc.date} • {doc.size}</p>
                    </div>
                  </div>
                  <button className="text-blue-600 text-sm hover:text-blue-700">
                    Download
                  </button>
                </div>
              ))}
              <button className="w-full bg-gray-100 text-gray-700 text-sm py-2 px-3 rounded-lg hover:bg-gray-200 mt-4">
                Upload Document
              </button>
            </div>
          </CardShell>

          {/* Quick Actions */}
          <CardShell title="Quick Actions" className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                <DollarSign className="w-8 h-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-blue-900">Pay Rent</span>
              </button>
              <button className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                <Wrench className="w-8 h-8 text-orange-600 mb-2" />
                <span className="text-sm font-medium text-orange-900">Report Issue</span>
              </button>
              <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                <FileText className="w-8 h-8 text-green-600 mb-2" />
                <span className="text-sm font-medium text-green-900">View Lease</span>
              </button>
              <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                <Home className="w-8 h-8 text-purple-600 mb-2" />
                <span className="text-sm font-medium text-purple-900">Renewal Info</span>
              </button>
            </div>
          </CardShell>
        </div>
      </div>
    </RequireCapability>
  );
}

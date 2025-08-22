'use client';

import React from 'react';
import { RequireCapability } from '@/lib/rbac/RequireCapability';
import { useSession } from '@/lib/session/SessionProvider';
import { CardShell } from '@/components/ui/card-shell';
import { KpiMetric } from '@/components/ui/kpi-metric';
import { Wrench, Calendar, DollarSign, Clock, MapPin, FileText, AlertTriangle, CheckCircle, PlayCircle } from 'lucide-react';

/**
 * Vendor Dashboard - Job-scoped view
 * Based on specs: Assigned jobs (open), Today's schedule, Overdue, Completed MTD
 */
export function VendorDashboard() {
  const { sessionData } = useSession();

  return (
    <RequireCapability capabilities={['vendor:jobs:read']}>
      <div className="space-y-6">
        {/* Vendor KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <KpiMetric
            label="Open Jobs"
            value="12"
            delta={{ value: 8, type: 'increase' }}
            icon={<Wrench className="w-6 h-6" />}
          />
          <KpiMetric
            label="Today's Schedule"
            value="4"
            delta={{ value: 0, type: 'neutral' }}
            icon={<Calendar className="w-6 h-6" />}
          />
          <KpiMetric
            label="Overdue Jobs"
            value="2"
            delta={{ value: 1, type: 'decrease' }}
            icon={<AlertTriangle className="w-6 h-6" />}
          />
          <KpiMetric
            label="Completed MTD"
            value="28"
            delta={{ value: 12, type: 'increase' }}
            icon={<CheckCircle className="w-6 h-6" />}
          />
        </div>

        {/* Job Queue & Today's Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Job Queue */}
          <CardShell title="My Job Queue" className="p-6">
            <div className="space-y-4">
              {[
                { 
                  id: "WO-045", 
                  property: "Metro Heights", 
                  unit: "Apt 3B", 
                  category: "HVAC", 
                  priority: "High", 
                  sla: "2 hours", 
                  status: "new",
                  description: "AC unit not cooling properly"
                },
                { 
                  id: "WO-043", 
                  property: "Downtown Suites", 
                  unit: "Unit 7A", 
                  category: "Plumbing", 
                  priority: "Medium", 
                  sla: "1 day", 
                  status: "accepted",
                  description: "Kitchen sink drainage slow"
                },
                { 
                  id: "WO-041", 
                  property: "Sunset Plaza", 
                  unit: "Apt 12C", 
                  category: "Electrical", 
                  priority: "Low", 
                  sla: "3 days", 
                  status: "in-progress",
                  description: "Bedroom outlet not working"
                },
              ].map((job, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">{job.id}</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          job.priority === 'High' ? 'bg-red-100 text-red-700' :
                          job.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {job.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{job.property} • {job.unit}</p>
                      <p className="text-sm font-medium text-gray-900">{job.category}</p>
                      <p className="text-xs text-gray-500 mt-1">{job.description}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      job.status === 'new' ? 'bg-blue-100 text-blue-700' :
                      job.status === 'accepted' ? 'bg-green-100 text-green-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>SLA: {job.sla}</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Pending response</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {job.status === 'new' && (
                      <>
                        <button className="flex-1 bg-green-600 text-white text-xs py-2 px-3 rounded-lg hover:bg-green-700">
                          Accept Job
                        </button>
                        <button className="flex-1 bg-gray-100 text-gray-700 text-xs py-2 px-3 rounded-lg hover:bg-gray-200">
                          Decline
                        </button>
                      </>
                    )}
                    {job.status === 'accepted' && (
                      <button className="w-full bg-blue-600 text-white text-xs py-2 px-3 rounded-lg hover:bg-blue-700">
                        Start Job
                      </button>
                    )}
                    {job.status === 'in-progress' && (
                      <button className="w-full bg-orange-600 text-white text-xs py-2 px-3 rounded-lg hover:bg-orange-700">
                        Update Progress
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardShell>

          {/* Today's Schedule */}
          <CardShell title="Today's Schedule" className="p-6">
            <div className="space-y-4">
              {[
                { time: "9:00 AM", id: "WO-041", property: "Sunset Plaza", unit: "Apt 12C", status: "in-progress", eta: "2 hours" },
                { time: "2:00 PM", id: "WO-038", property: "Metro Heights", unit: "Apt 5A", status: "scheduled", eta: "1 hour" },
                { time: "4:30 PM", id: "WO-036", property: "Downtown Suites", unit: "Unit 9B", status: "scheduled", eta: "45 mins" },
              ].map((appointment, index) => (
                <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-semibold text-gray-900">{appointment.time}</span>
                    {appointment.status === 'in-progress' ? (
                      <PlayCircle className="w-5 h-5 text-blue-500 mt-1" />
                    ) : (
                      <Calendar className="w-5 h-5 text-gray-400 mt-1" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{appointment.id}</p>
                    <p className="text-sm text-gray-600">{appointment.property} • {appointment.unit}</p>
                    <p className="text-xs text-gray-500">ETA: {appointment.eta}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    appointment.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {appointment.status}
                  </span>
                </div>
              ))}
              <button className="w-full bg-purple-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-purple-700 mt-4">
                Optimize Route with AI
              </button>
            </div>
          </CardShell>
        </div>

        {/* Performance & Invoicing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Metrics */}
          <CardShell title="Performance Metrics" className="p-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900">First-Time Fix Rate</h4>
                  <p className="text-2xl font-bold text-green-700">92%</p>
                  <p className="text-sm text-green-600">+5% vs last month</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900">Avg Response Time</h4>
                  <p className="text-2xl font-bold text-blue-700">2.4 hrs</p>
                  <p className="text-sm text-blue-600">-20 mins improvement</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900">SLA Hit Rate</h4>
                  <p className="text-2xl font-bold text-purple-700">95%</p>
                  <p className="text-sm text-purple-600">+3% vs last month</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-yellow-900">Customer Rating</h4>
                  <p className="text-2xl font-bold text-yellow-700">4.8/5</p>
                  <p className="text-sm text-yellow-600">Based on 24 reviews</p>
                </div>
              </div>
            </div>
          </CardShell>

          {/* Invoicing & Payments */}
          <CardShell title="Invoicing & Payments" className="p-6">
            <div className="space-y-4">
              {[
                { id: "INV-024", jobs: ["WO-034", "WO-035"], amount: "$450", status: "pending", date: "Feb 15" },
                { id: "INV-023", jobs: ["WO-031", "WO-032", "WO-033"], amount: "$680", status: "approved", date: "Feb 10" },
                { id: "INV-022", jobs: ["WO-028", "WO-029"], amount: "$320", status: "paid", date: "Feb 5" },
              ].map((invoice, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{invoice.id}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        invoice.status === 'paid' ? 'bg-green-100 text-green-700' :
                        invoice.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {invoice.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{invoice.jobs.join(', ')}</p>
                    <p className="text-xs text-gray-500">Submitted {invoice.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{invoice.amount}</p>
                    <button className="text-blue-600 text-xs hover:text-blue-700">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
              <button className="w-full bg-green-600 text-white text-sm py-2 px-3 rounded-lg hover:bg-green-700 mt-4">
                Generate Invoice
              </button>
            </div>
          </CardShell>
        </div>

        {/* AI Assistant & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Assistant */}
          <CardShell title="AI Work Assistant" className="p-6">
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900">Route Optimization</h4>
                    <p className="text-sm text-blue-800 mb-2">
                      Optimized route saves 45 minutes and $12 in gas for today's jobs.
                    </p>
                    <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                      View Optimized Route →
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-start gap-3">
                  <Wrench className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-yellow-900">Parts Recommendation</h4>
                    <p className="text-sm text-yellow-800 mb-2">
                      HVAC job likely needs 2" filter and thermostat battery. Pre-order?
                    </p>
                    <button className="text-yellow-600 text-sm font-medium hover:text-yellow-700">
                      Order Parts →
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-900">Quality Improvement</h4>
                    <p className="text-sm text-green-800 mb-2">
                      Your completion photos improve customer satisfaction by 15%.
                    </p>
                    <button className="text-green-600 text-sm font-medium hover:text-green-700">
                      View Tips →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </CardShell>

          {/* Quick Actions */}
          <CardShell title="Quick Actions" className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                <PlayCircle className="w-8 h-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-blue-900">Start First Job</span>
              </button>
              <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                <FileText className="w-8 h-8 text-green-600 mb-2" />
                <span className="text-sm font-medium text-green-900">Upload Photos</span>
              </button>
              <button className="flex flex-col items-center p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                <MapPin className="w-8 h-8 text-orange-600 mb-2" />
                <span className="text-sm font-medium text-orange-900">Mark En-Route</span>
              </button>
              <button className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                <DollarSign className="w-8 h-8 text-purple-600 mb-2" />
                <span className="text-sm font-medium text-purple-900">Request Parts</span>
              </button>
            </div>
          </CardShell>
        </div>
      </div>
    </RequireCapability>
  );
}

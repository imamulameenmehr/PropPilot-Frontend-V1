'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { MoreHorizontal } from 'lucide-react';

interface MaintenanceStatus {
  onRepairment: number;
  awaitingRepair: number;
  onRequest: number;
  total: number;
}

export function BuildingCondition() {
  const [status, setStatus] = useState<MaintenanceStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMaintenanceStatus();
  }, []);

  const fetchMaintenanceStatus = async () => {
    try {
      // Mock data matching reference
      await new Promise(resolve => setTimeout(resolve, 700));
      
      const mockData: MaintenanceStatus = {
        onRepairment: 56,
        awaitingRepair: 48,
        onRequest: 32,
        total: 136,
      };
      
      setStatus(mockData);
    } catch (error) {
      console.error('Failed to fetch maintenance status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="col-span-12 lg:col-span-4">
        <div className="bg-white rounded-2xl p-6 border border-neutral-200 h-80">
          <div className="animate-pulse">
            <div className="flex items-center justify-between mb-6">
              <div className="h-6 bg-neutral-200 rounded w-32"></div>
              <div className="h-5 bg-neutral-200 rounded w-5"></div>
            </div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <div className="flex justify-between mb-2">
                    <div className="h-4 bg-neutral-200 rounded w-24"></div>
                    <div className="h-4 bg-neutral-200 rounded w-8"></div>
                  </div>
                  <div className="h-2 bg-neutral-200 rounded"></div>
                </div>
              ))}
            </div>
            <div className="mt-6 h-10 bg-neutral-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!status) return null;

  const progressItems = [
    {
      label: 'On repairment progress',
      value: status.onRepairment,
      total: status.total,
      color: 'bg-teal-600',
      bgColor: 'bg-teal-100'
    },
    {
      label: 'Awaiting for repairment',
      value: status.awaitingRepair,
      total: status.total,
      color: 'bg-red-500',
      bgColor: 'bg-red-100'
    },
    {
      label: 'On request',
      value: status.onRequest,
      total: status.total,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-100'
    }
  ];

  return (
    <div className="col-span-12 lg:col-span-4">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">Building Condition</h3>
          <button className="p-1 text-neutral-400 hover:text-neutral-600 rounded-md">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Items */}
        <div className="space-y-5">
          {progressItems.map((item, index) => {
            const percentage = (item.value / item.total) * 100;
            
            return (
              <div key={index}>
                {/* Label and Value */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-neutral-700">
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold text-neutral-900">
                    {item.value}
                  </span>
                </div>
                
                {/* Progress Bar */}
                <div className={cn("w-full h-2 rounded-full", item.bgColor)}>
                  <div
                    className={cn("h-2 rounded-full transition-all duration-300", item.color)}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Button */}
        <button className="w-full mt-6 px-4 py-3 bg-transparent border border-neutral-300 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50 transition-colors">
          Maintenance Details
        </button>
      </div>
    </div>
  );
}
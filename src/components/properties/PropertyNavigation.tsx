'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Home,
  Building,
  FileText,
  TrendingUp
} from 'lucide-react';

interface PropertyNavigationProps {
  propertyId: string;
  currentPage: 'overview' | 'units' | 'documents' | 'analytics';
  unitsCount?: number;
}

export default function PropertyNavigation({ 
  propertyId, 
  currentPage, 
  unitsCount = 0 
}: PropertyNavigationProps) {
  const router = useRouter();

  const navigationItems = [
    {
      key: 'overview',
      label: 'Overview',
      icon: Home,
      path: `/properties/${propertyId}`,
    },
    {
      key: 'units',
      label: `Units (${unitsCount})`,
      icon: Building,
      path: `/properties/${propertyId}/units`,
    },
    {
      key: 'documents',
      label: 'Documents',
      icon: FileText,
      path: `/properties/${propertyId}/documents`,
    },
    {
      key: 'analytics',
      label: 'Analytics',
      icon: TrendingUp,
      path: `/properties/${propertyId}/analytics`,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-1">
      <div className="flex items-center gap-1 overflow-x-auto">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.key;
          
          return (
            <button
              key={item.key}
              onClick={() => router.push(item.path)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

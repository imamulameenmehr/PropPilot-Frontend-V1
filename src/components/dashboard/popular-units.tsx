'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { MoreHorizontal } from 'lucide-react';

interface UnitCategory {
  type: string;
  count: number;
  color: string;
}

export function PopularUnits() {
  const [categories, setCategories] = useState<UnitCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPopularUnits();
  }, []);

  const fetchPopularUnits = async () => {
    try {
      // Simulate API call with reference data
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const mockData: UnitCategory[] = [
        { type: 'House', count: 14839, color: 'bg-teal-600' },
        { type: 'Apartment', count: 6738, color: 'bg-red-500' },
        { type: 'Villa', count: 8377, color: 'bg-yellow-500' },
      ];
      
      setCategories(mockData);
    } catch (error) {
      console.error('Failed to fetch popular units:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="col-span-12 lg:col-span-4">
        <div className="bg-white rounded-2xl p-6 border border-neutral-200 h-80">
          <div className="animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="h-5 bg-neutral-200 rounded w-24"></div>
              <div className="h-5 bg-neutral-200 rounded w-5"></div>
            </div>
            <div className="mb-6">
              <div className="h-6 bg-neutral-200 rounded w-20 mb-2"></div>
              <div className="h-8 bg-neutral-200 rounded w-32"></div>
            </div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-neutral-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalUnits = categories.reduce((sum, cat) => sum + cat.count, 0);

  return (
    <div className="col-span-12 lg:col-span-4">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Popular Unit</h3>
          <button className="p-1 text-neutral-400 hover:text-neutral-600 rounded-md">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Total Units */}
        <div className="mb-6">
          <p className="text-sm text-neutral-500 mb-1">Sold all the time</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-neutral-900">
              {totalUnits.toLocaleString()}
            </span>
            <span className="text-sm text-neutral-500">Units</span>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-4">
          {categories.map((category, index) => (
            <div key={index} className="space-y-2">
              {/* Category Bar */}
              <div className={cn(
                "h-12 rounded-lg flex items-center justify-between px-4 text-white font-medium",
                category.color
              )}>
                <span>{category.type}</span>
                <span>{category.count.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Unlock Premium */}
        <div className="mt-6 pt-4 border-t border-neutral-200">
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <div className="w-4 h-4 bg-neutral-200 rounded flex items-center justify-center">
              <span className="text-xs">🔒</span>
            </div>
            <span>Unlock in-depth analysis with a premium subscription</span>
          </div>
        </div>
      </div>
    </div>
  );
}
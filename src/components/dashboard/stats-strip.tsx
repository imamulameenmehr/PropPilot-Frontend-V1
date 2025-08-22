'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { DollarSign, Package, Eye, TrendingUp } from 'lucide-react';

interface StatCard {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: React.ReactNode;
  iconBg: string;
}

export function StatsStrip() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const statCards: StatCard[] = [
    {
      title: 'Total Income',
      value: '$84,884',
      change: '28.7%',
      changeType: 'positive',
      icon: <DollarSign className="w-5 h-5" />,
      iconBg: 'bg-yellow-500'
    },
    {
      title: 'Total Expenses',
      value: '$2,587.37',
      change: '',
      changeType: 'positive',
      icon: <Package className="w-5 h-5" />,
      iconBg: 'bg-yellow-500'
    },
    {
      title: 'Total Sold',
      value: '5,378',
      change: '',
      changeType: 'positive',
      icon: <TrendingUp className="w-5 h-5" />,
      iconBg: 'bg-teal-600'
    },
    {
      title: 'Total Views',
      value: '84,903',
      change: '',
      changeType: 'positive',
      icon: <Eye className="w-5 h-5" />,
      iconBg: 'bg-red-500'
    }
  ];

  if (isLoading) {
    return (
      <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-neutral-200 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-neutral-200 rounded-xl"></div>
              <div className="flex-1">
                <div className="h-4 bg-neutral-200 rounded w-20 mb-2"></div>
                <div className="h-6 bg-neutral-200 rounded w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl p-6 border border-neutral-200 hover:shadow-lg transition-shadow duration-200"
        >
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center text-white",
              card.iconBg
            )}>
              {card.icon}
            </div>
            
            <div className="flex-1">
              <p className="text-sm font-medium text-neutral-600 mb-1">
                {card.title}
              </p>
              
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-neutral-900">
                  {card.value}
                </span>
                
                {card.change && (
                  <span className={cn(
                    "text-sm font-medium flex items-center gap-1",
                    card.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  )}>
                    {card.changeType === 'positive' ? '↗' : '↘'} {card.change}
                  </span>
                )}
              </div>
              
              {index === 0 && (
                <p className="text-xs text-neutral-500 mt-1">
                  Compare from last year
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartData {
  month: string;
  income: number;
  expenses: number;
}

const timeRangeOptions = [
  { value: '1M', label: '1M' },
  { value: '3M', label: '3M' },
  { value: '6M', label: '6M' },
  { value: '1Y', label: '1Y' },
];

export function QuickStatsChart() {
  const [timeRange, setTimeRange] = useState('6M');
  const [data, setData] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchChartData();
  }, [timeRange]);

  const fetchChartData = async () => {
    setIsLoading(true);
    try {
      // Simulate API call with mock data that matches reference
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const mockData: ChartData[] = [
        { month: 'Dec', income: 5000, expenses: 3000 },
        { month: 'Jan', income: 6000, expenses: 3200 },
        { month: 'Feb', income: 8000, expenses: 3500 },
        { month: 'Mar', income: 12000, expenses: 4000 },
        { month: 'Apr', income: 15000, expenses: 4500 },
        { month: 'May', income: 14000, expenses: 4200 },
        { month: 'Jun', income: 16000, expenses: 4800 },
        { month: 'Jul', income: 14000, expenses: 4600 },
        { month: 'Aug', income: 15000, expenses: 5000 },
        { month: 'Sep', income: 14849, expenses: 5200 },
      ];
      
      setData(mockData);
    } catch (error) {
      console.error('Failed to fetch chart data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTooltipValue = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="col-span-12 lg:col-span-8">
        <div className="bg-white rounded-2xl p-6 border border-neutral-200 h-80">
          <div className="animate-pulse">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="h-5 bg-neutral-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-neutral-200 rounded w-32"></div>
              </div>
              <div className="flex gap-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-8 bg-neutral-200 rounded w-10"></div>
                ))}
              </div>
            </div>
            <div className="h-48 bg-neutral-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="col-span-12 lg:col-span-8">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-1">Quick Stats</h3>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-neutral-900">$84,884.48</span>
              <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                ↗ 28.7% <span className="text-neutral-500">vs last month</span>
              </span>
            </div>
          </div>
          
          {/* Time Range Tabs */}
          <div className="flex bg-neutral-100 rounded-lg p-1">
            {timeRangeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setTimeRange(option.value)}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
                  timeRange === option.value
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-600 hover:text-neutral-900"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chart */}
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="month" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#64748b' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickFormatter={(value) => `${value / 1000}K`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border border-neutral-200 rounded-lg shadow-lg">
                        <p className="text-sm font-medium text-neutral-900 mb-2">
                          Tuesday, June 2024
                        </p>
                        {payload.map((entry, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <div 
                              className="w-2 h-2 rounded-full" 
                              style={{ backgroundColor: entry.color }}
                            />
                            <span className="text-sm text-neutral-600 capitalize">
                              {entry.dataKey}: {formatTooltipValue(entry.value as number)}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line 
                type="monotone" 
                dataKey="income" 
                stroke="#1f2937" 
                strokeWidth={2}
                dot={{ fill: '#1f2937', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#1f2937' }}
              />
              <Line 
                type="monotone" 
                dataKey="expenses" 
                stroke="#ef4444" 
                strokeWidth={2}
                dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#ef4444' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
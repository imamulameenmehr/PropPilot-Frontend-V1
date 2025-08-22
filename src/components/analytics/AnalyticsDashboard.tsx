'use client';

import React, { useState, useEffect } from 'react';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { cn } from '@/lib/utils';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Home,
  Users,
  Eye,
  Calendar,
  MapPin,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Zap,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw
} from 'lucide-react';

interface AnalyticsData {
  overview: {
    totalProperties: number;
    totalUnits: number;
    totalRevenue: number;
    occupancyRate: number;
    averageRent: number;
    totalViews: number;
    totalInquiries: number;
    conversionRate: number;
  };
  trends: {
    revenueGrowth: number;
    propertyGrowth: number;
    viewsGrowth: number;
    inquiriesGrowth: number;
  };
  propertyPerformance: Array<{
    id: string;
    name: string;
    views: number;
    inquiries: number;
    revenue: number;
    occupancyRate: number;
    conversionRate: number;
  }>;
  locationAnalytics: Array<{
    city: string;
    state: string;
    propertyCount: number;
    averageRent: number;
    totalViews: number;
    totalInquiries: number;
  }>;
  monthlyData: Array<{
    month: string;
    revenue: number;
    views: number;
    inquiries: number;
    newProperties: number;
  }>;
  propertyTypes: Array<{
    type: string;
    count: number;
    averageRent: number;
    totalRevenue: number;
  }>;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  icon,
  trend = 'neutral',
  subtitle
}) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-neutral-600';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return <ArrowUpRight className="w-4 h-4" />;
      case 'down': return <ArrowDownRight className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-neutral-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-blue-50 rounded-lg">
          {icon}
        </div>
        {change !== undefined && (
          <div className={cn("flex items-center gap-1 text-sm font-medium", getTrendColor())}>
            {getTrendIcon()}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-2xl font-bold text-neutral-900">{value}</h3>
        <p className="text-sm text-neutral-600">{title}</p>
        {subtitle && (
          <p className="text-xs text-neutral-500">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, children, action }) => {
  return (
    <div className="bg-white rounded-lg border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
};

export const AnalyticsDashboard: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setRefreshing(true);
      const response = await fetchWithAuth(`/api/analytics?timeRange=${timeRange}`);
      
      if (response.ok) {
        const result = await response.json();
        setData(result.data);
      } else {
        console.error('Failed to fetch analytics data');
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2 text-neutral-600">
          <RefreshCw className="w-5 h-5 animate-spin" />
          Loading analytics...
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <Activity className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
        <p className="text-neutral-500">No analytics data available</p>
        <button
          onClick={fetchAnalytics}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (num: number) => {
    return `${num.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Analytics Dashboard</h1>
          <p className="text-neutral-600">Track your property performance and insights</p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Time Range Selector */}
          <div className="flex bg-neutral-100 rounded-lg p-1">
            {[
              { value: '7d', label: '7D' },
              { value: '30d', label: '30D' },
              { value: '90d', label: '90D' },
              { value: '1y', label: '1Y' }
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setTimeRange(option.value as any)}
                className={cn(
                  "px-3 py-1 text-sm font-medium rounded-md transition-colors",
                  timeRange === option.value
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-neutral-600 hover:text-neutral-900"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          
          {/* Refresh Button */}
          <button
            onClick={fetchAnalytics}
            disabled={refreshing}
            className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn("w-5 h-5", refreshing && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(data.overview.totalRevenue)}
          change={data.trends.revenueGrowth}
          trend={data.trends.revenueGrowth > 0 ? 'up' : data.trends.revenueGrowth < 0 ? 'down' : 'neutral'}
          icon={<DollarSign className="w-6 h-6 text-blue-600" />}
          subtitle="Monthly recurring revenue"
        />
        
        <MetricCard
          title="Properties"
          value={formatNumber(data.overview.totalProperties)}
          change={data.trends.propertyGrowth}
          trend={data.trends.propertyGrowth > 0 ? 'up' : 'neutral'}
          icon={<Home className="w-6 h-6 text-blue-600" />}
          subtitle={`${data.overview.totalUnits} total units`}
        />
        
        <MetricCard
          title="Total Views"
          value={formatNumber(data.overview.totalViews)}
          change={data.trends.viewsGrowth}
          trend={data.trends.viewsGrowth > 0 ? 'up' : data.trends.viewsGrowth < 0 ? 'down' : 'neutral'}
          icon={<Eye className="w-6 h-6 text-blue-600" />}
          subtitle="Property page views"
        />
        
        <MetricCard
          title="Inquiries"
          value={formatNumber(data.overview.totalInquiries)}
          change={data.trends.inquiriesGrowth}
          trend={data.trends.inquiriesGrowth > 0 ? 'up' : data.trends.inquiriesGrowth < 0 ? 'down' : 'neutral'}
          icon={<Users className="w-6 h-6 text-blue-600" />}
          subtitle={`${formatPercentage(data.overview.conversionRate)} conversion rate`}
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Average Rent"
          value={formatCurrency(data.overview.averageRent)}
          icon={<Target className="w-6 h-6 text-green-600" />}
          subtitle="Per unit per month"
        />
        
        <MetricCard
          title="Occupancy Rate"
          value={formatPercentage(data.overview.occupancyRate)}
          icon={<Activity className="w-6 h-6 text-green-600" />}
          subtitle="Currently occupied units"
        />
        
        <MetricCard
          title="Conversion Rate"
          value={formatPercentage(data.overview.conversionRate)}
          icon={<Zap className="w-6 h-6 text-green-600" />}
          subtitle="Views to inquiries"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Performance Chart */}
        <ChartCard title="Monthly Performance">
          <div className="space-y-4">
            {data.monthlyData.slice(-6).map((month, index) => (
              <div key={month.month} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <span className="text-sm font-medium text-neutral-700">{month.month}</span>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <span className="text-neutral-600">
                    Revenue: {formatCurrency(month.revenue)}
                  </span>
                  <span className="text-neutral-600">
                    Views: {formatNumber(month.views)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Property Types Distribution */}
        <ChartCard title="Property Types">
          <div className="space-y-4">
            {data.propertyTypes.map((type, index) => {
              const percentage = (type.count / data.overview.totalProperties) * 100;
              return (
                <div key={type.type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-neutral-700">{type.type}</span>
                    <span className="text-sm text-neutral-600">
                      {type.count} ({formatPercentage(percentage)})
                    </span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>
      </div>

      {/* Top Performing Properties */}
      <ChartCard title="Top Performing Properties">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200">
                <th className="text-left py-3 px-4 font-medium text-neutral-700">Property</th>
                <th className="text-right py-3 px-4 font-medium text-neutral-700">Views</th>
                <th className="text-right py-3 px-4 font-medium text-neutral-700">Inquiries</th>
                <th className="text-right py-3 px-4 font-medium text-neutral-700">Revenue</th>
                <th className="text-right py-3 px-4 font-medium text-neutral-700">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {data.propertyPerformance.slice(0, 5).map((property) => (
                <tr key={property.id} className="border-b border-neutral-100 hover:bg-neutral-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-neutral-900">{property.name}</div>
                  </td>
                  <td className="text-right py-3 px-4 text-neutral-600">
                    {formatNumber(property.views)}
                  </td>
                  <td className="text-right py-3 px-4 text-neutral-600">
                    {formatNumber(property.inquiries)}
                  </td>
                  <td className="text-right py-3 px-4 text-neutral-600">
                    {formatCurrency(property.revenue)}
                  </td>
                  <td className="text-right py-3 px-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-xs font-medium",
                      property.conversionRate > 5
                        ? "bg-green-100 text-green-800"
                        : property.conversionRate > 2
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    )}>
                      {formatPercentage(property.conversionRate)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      {/* Location Analytics */}
      <ChartCard title="Location Performance">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.locationAnalytics.slice(0, 6).map((location) => (
            <div key={`${location.city}-${location.state}`} className="p-4 bg-neutral-50 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-neutral-900">
                  {location.city}, {location.state}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Properties:</span>
                  <span className="font-medium">{location.propertyCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Avg. Rent:</span>
                  <span className="font-medium">{formatCurrency(location.averageRent)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Views:</span>
                  <span className="font-medium">{formatNumber(location.totalViews)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Inquiries:</span>
                  <span className="font-medium">{formatNumber(location.totalInquiries)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  );
};

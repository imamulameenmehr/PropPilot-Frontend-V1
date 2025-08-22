'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import PropertyNavigation from '@/components/properties/PropertyNavigation';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Eye,
  Users,
  DollarSign,
  Activity,
  Calendar,
  RefreshCw,
  BarChart3
} from 'lucide-react';

interface PropertyAnalytics {
  property: {
    id: string;
    name: string;
    views: number;
    inquiries: number;
    revenue: number;
    occupancyRate: number;
    conversionRate: number;
  };
  trends: {
    viewsGrowth: number;
    inquiriesGrowth: number;
    revenueGrowth: number;
  };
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
      case 'up': return <TrendingUp className="w-4 h-4" />;
      case 'down': return <TrendingDown className="w-4 h-4" />;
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

export default function PropertyAnalyticsPage() {
  const params = useParams();
  const propertyId = params.id as string;
  const [analytics, setAnalytics] = useState<PropertyAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setRefreshing(true);
      const response = await fetchWithAuth(`/api/analytics/property/${propertyId}?timeRange=${timeRange}`);
      
      if (response.ok) {
        const result = await response.json();
        setAnalytics(result.data);
      } else {
        console.error('Failed to fetch property analytics');
      }
    } catch (error) {
      console.error('Error fetching property analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [propertyId, timeRange]);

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

  if (loading) {
    return (
      <DashboardLayout title="Property Analytics" currentPath="/properties">
        <div className="space-y-6">
          <PropertyNavigation propertyId={propertyId} currentPage="analytics" />
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-2 text-neutral-600">
              <RefreshCw className="w-5 h-5 animate-spin" />
              Loading analytics...
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!analytics) {
    return (
      <DashboardLayout title="Property Analytics" currentPath="/properties">
        <div className="space-y-6">
          <PropertyNavigation propertyId={propertyId} currentPage="analytics" />
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <p className="text-neutral-500">No analytics data available</p>
            <button
              onClick={fetchAnalytics}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Property Analytics" currentPath="/properties">
      <div className="space-y-6">
        {/* Navigation */}
        <PropertyNavigation propertyId={propertyId} currentPage="analytics" />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">Property Analytics</h1>
            <p className="text-neutral-600">{analytics.property.name}</p>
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

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <MetricCard
            title="Total Views"
            value={formatNumber(analytics.property.views)}
            change={analytics.trends.viewsGrowth}
            trend={analytics.trends.viewsGrowth > 0 ? 'up' : analytics.trends.viewsGrowth < 0 ? 'down' : 'neutral'}
            icon={<Eye className="w-6 h-6 text-blue-600" />}
            subtitle="Property page views"
          />
          
          <MetricCard
            title="Inquiries"
            value={formatNumber(analytics.property.inquiries)}
            change={analytics.trends.inquiriesGrowth}
            trend={analytics.trends.inquiriesGrowth > 0 ? 'up' : analytics.trends.inquiriesGrowth < 0 ? 'down' : 'neutral'}
            icon={<Users className="w-6 h-6 text-blue-600" />}
            subtitle={`${formatPercentage(analytics.property.conversionRate)} conversion rate`}
          />
          
          <MetricCard
            title="Revenue"
            value={formatCurrency(analytics.property.revenue)}
            change={analytics.trends.revenueGrowth}
            trend={analytics.trends.revenueGrowth > 0 ? 'up' : analytics.trends.revenueGrowth < 0 ? 'down' : 'neutral'}
            icon={<DollarSign className="w-6 h-6 text-blue-600" />}
            subtitle="Monthly revenue"
          />
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MetricCard
            title="Occupancy Rate"
            value={formatPercentage(analytics.property.occupancyRate)}
            icon={<Activity className="w-6 h-6 text-green-600" />}
            subtitle="Currently occupied units"
          />
          
          <MetricCard
            title="Conversion Rate"
            value={formatPercentage(analytics.property.conversionRate)}
            icon={<BarChart3 className="w-6 h-6 text-green-600" />}
            subtitle="Views to inquiries"
          />
        </div>

        {/* Performance Summary */}
        <div className="bg-white rounded-lg border border-neutral-200 p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Performance Summary</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-neutral-700 mb-3">Key Metrics</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Total Views:</span>
                  <span className="font-medium">{formatNumber(analytics.property.views)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Total Inquiries:</span>
                  <span className="font-medium">{formatNumber(analytics.property.inquiries)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Monthly Revenue:</span>
                  <span className="font-medium">{formatCurrency(analytics.property.revenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Occupancy Rate:</span>
                  <span className="font-medium">{formatPercentage(analytics.property.occupancyRate)}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-neutral-700 mb-3">Growth Trends</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-neutral-600">Views Growth:</span>
                  <div className={cn(
                    "flex items-center gap-1 text-sm font-medium",
                    analytics.trends.viewsGrowth > 0 ? "text-green-600" : 
                    analytics.trends.viewsGrowth < 0 ? "text-red-600" : "text-neutral-600"
                  )}>
                    {analytics.trends.viewsGrowth > 0 ? <TrendingUp className="w-4 h-4" /> : 
                     analytics.trends.viewsGrowth < 0 ? <TrendingDown className="w-4 h-4" /> : null}
                    {Math.abs(analytics.trends.viewsGrowth)}%
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-neutral-600">Inquiries Growth:</span>
                  <div className={cn(
                    "flex items-center gap-1 text-sm font-medium",
                    analytics.trends.inquiriesGrowth > 0 ? "text-green-600" : 
                    analytics.trends.inquiriesGrowth < 0 ? "text-red-600" : "text-neutral-600"
                  )}>
                    {analytics.trends.inquiriesGrowth > 0 ? <TrendingUp className="w-4 h-4" /> : 
                     analytics.trends.inquiriesGrowth < 0 ? <TrendingDown className="w-4 h-4" /> : null}
                    {Math.abs(analytics.trends.inquiriesGrowth)}%
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-neutral-600">Revenue Growth:</span>
                  <div className={cn(
                    "flex items-center gap-1 text-sm font-medium",
                    analytics.trends.revenueGrowth > 0 ? "text-green-600" : 
                    analytics.trends.revenueGrowth < 0 ? "text-red-600" : "text-neutral-600"
                  )}>
                    {analytics.trends.revenueGrowth > 0 ? <TrendingUp className="w-4 h-4" /> : 
                     analytics.trends.revenueGrowth < 0 ? <TrendingDown className="w-4 h-4" /> : null}
                    {Math.abs(analytics.trends.revenueGrowth)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
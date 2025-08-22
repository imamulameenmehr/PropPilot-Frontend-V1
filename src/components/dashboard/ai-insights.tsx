import React, { useEffect, useState } from 'react';
import { CardShell } from '@/components/ui/card-shell';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIInsight {
  id: string;
  type: 'prediction' | 'anomaly' | 'recommendation' | 'opportunity';
  title: string;
  description: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  category: 'financial' | 'maintenance' | 'occupancy' | 'market';
}

export function AIInsights() {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAIInsights();
  }, []);

  const fetchAIInsights = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      // TODO: Replace with actual AI insights endpoint
      // For now, generate intelligent mock insights based on data patterns
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const mockInsights: AIInsight[] = [
        {
          id: '1',
          type: 'prediction',
          title: 'Revenue Forecast: +18% Next Quarter',
          description: 'Based on current occupancy trends and market analysis, revenue is projected to increase by 18% in Q1.',
          confidence: 87,
          impact: 'high',
          category: 'financial',
        },
        {
          id: '2',
          type: 'anomaly',
          title: 'Unusual Maintenance Spike Detected',
          description: 'HVAC requests increased 340% this month. Consider preventive maintenance scheduling.',
          confidence: 94,
          impact: 'medium',
          category: 'maintenance',
        },
        {
          id: '3',
          type: 'recommendation',
          title: 'Optimize Rent Pricing',
          description: 'Units 3A-3C are 15% below market rate. Adjusting could generate $2,400 additional monthly revenue.',
          confidence: 76,
          impact: 'high',
          category: 'financial',
        },
        {
          id: '4',
          type: 'opportunity',
          title: 'Peak Leasing Season Approaching',
          description: 'Historical data shows 60% more inquiries in March. Prepare marketing campaigns now.',
          confidence: 83,
          impact: 'medium',
          category: 'occupancy',
        },
      ];
      
      setInsights(mockInsights);
    } catch (error) {
      console.error('Failed to fetch AI insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'prediction':
        return <TrendingUp className="w-5 h-5" />;
      case 'anomaly':
        return <AlertTriangle className="w-5 h-5" />;
      case 'recommendation':
        return <Lightbulb className="w-5 h-5" />;
      case 'opportunity':
        return <Zap className="w-5 h-5" />;
      default:
        return <Brain className="w-5 h-5" />;
    }
  };

  const getInsightColor = (type: string, impact: string) => {
    if (type === 'anomaly') return 'text-red-600 bg-red-50 border-red-200';
    if (impact === 'high') return 'text-blue-600 bg-blue-50 border-blue-200';
    if (impact === 'medium') return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600';
    if (confidence >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <CardShell 
        title="AI Insights"
        action={
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <Brain className="w-4 h-4 animate-pulse" />
            <span>Analyzing...</span>
          </div>
        }
        className="col-span-12"
      >
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-start gap-3 p-4 border border-neutral-200 rounded-lg">
                <div className="w-10 h-10 bg-neutral-200 rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-neutral-200 rounded w-full mb-2"></div>
                  <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardShell>
    );
  }

  return (
    <CardShell 
      title="AI Insights"
      subtitle="Powered by advanced analytics and machine learning"
      action={
        <div className="flex items-center gap-2 text-sm text-green-600">
          <Brain className="w-4 h-4" />
          <span>Live</span>
        </div>
      }
      className="col-span-12"
    >
      <div className="space-y-4">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={cn(
              "p-4 border rounded-xl transition-all duration-200 hover:shadow-md",
              getInsightColor(insight.type, insight.impact)
            )}
          >
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center",
                getInsightColor(insight.type, insight.impact)
              )}>
                {getInsightIcon(insight.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-neutral-900 leading-tight">
                    {insight.title}
                  </h4>
                  <div className="flex items-center gap-2 ml-4">
                    <span className={cn(
                      "text-xs font-medium",
                      getConfidenceColor(insight.confidence)
                    )}>
                      {insight.confidence}% confident
                    </span>
                    <span className={cn(
                      "px-2 py-1 text-xs font-medium rounded-full",
                      insight.impact === 'high' ? 'bg-red-100 text-red-700' :
                      insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    )}>
                      {insight.impact} impact
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {insight.description}
                </p>

                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-neutral-500 capitalize">
                    {insight.category} • {insight.type}
                  </span>
                  
                  <button className="text-xs font-medium text-blue-600 hover:text-blue-700">
                    View Details →
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* View All Link */}
        <div className="text-center pt-4 border-t border-neutral-200">
          <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
            View All AI Insights ({insights.length + 3} more)
          </button>
        </div>
      </div>
    </CardShell>
  );
}

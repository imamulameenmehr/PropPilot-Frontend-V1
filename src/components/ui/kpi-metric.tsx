import React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KpiMetricProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  delta?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
  };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function KpiMetric({
  icon,
  label,
  value,
  delta,
  size = 'md',
  className,
}: KpiMetricProps) {
  const formatValue = (val: string | number) => {
    if (typeof val === 'number') {
      return new Intl.NumberFormat('en-US', {
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(val);
    }
    return val;
  };

  const getDeltaIcon = (type: string) => {
    switch (type) {
      case 'increase':
        return <TrendingUp className="w-3 h-3" />;
      case 'decrease':
        return <TrendingDown className="w-3 h-3" />;
      default:
        return <Minus className="w-3 h-3" />;
    }
  };

  const getDeltaColor = (type: string) => {
    switch (type) {
      case 'increase':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'decrease':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-neutral-100 text-neutral-600 border-neutral-200';
    }
  };

  const sizeClasses = {
    sm: {
      icon: 'w-8 h-8',
      value: 'text-lg font-semibold',
      label: 'text-xs',
    },
    md: {
      icon: 'w-10 h-10',
      value: 'text-xl font-semibold',
      label: 'text-sm',
    },
    lg: {
      icon: 'w-12 h-12',
      value: 'text-3xl font-bold',
      label: 'text-sm',
    },
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Icon */}
      <div className={cn(
        "rounded-full bg-neutral-50 border border-neutral-200 flex items-center justify-center text-neutral-600",
        sizeClasses[size].icon
      )}>
        {icon}
      </div>

      {/* Content */}
      <div className="space-y-1">
        <p className={cn(
          "font-medium text-neutral-600 leading-tight",
          sizeClasses[size].label
        )}>
          {label}
        </p>
        
        <div className="flex items-end justify-between">
          <span className={cn(
            "text-neutral-900 leading-none",
            sizeClasses[size].value
          )}>
            {formatValue(value)}
          </span>
          
          {delta && (
            <div className={cn(
              "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border",
              getDeltaColor(delta.type)
            )}>
              {getDeltaIcon(delta.type)}
              <span>{Math.abs(delta.value)}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

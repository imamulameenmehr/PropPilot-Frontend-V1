import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  label: string;
  value: number;
  total: number;
  color?: 'green' | 'yellow' | 'neutral';
  onClick?: () => void;
  className?: string;
}

export function ProgressBar({
  label,
  value,
  total,
  color = 'neutral',
  onClick,
  className,
}: ProgressBarProps) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  const colorClasses = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    neutral: 'bg-neutral-400',
  };

  return (
    <div 
      className={cn(
        "space-y-2",
        onClick && "cursor-pointer hover:bg-neutral-50 p-2 rounded-lg -m-2 transition-colors",
        className
      )}
      onClick={onClick}
    >
      {/* Label and Value */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-900">
          {label}
        </span>
        <span className="text-sm font-semibold text-neutral-600">
          {value}
        </span>
      </div>

      {/* Progress Track */}
      <div className="w-full bg-neutral-200 rounded-full h-2.5 overflow-hidden">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-300 ease-out",
            colorClasses[color]
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      {/* Percentage Text */}
      <div className="text-right">
        <span className="text-xs text-neutral-500">
          {percentage.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

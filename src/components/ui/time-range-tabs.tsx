import React from 'react';
import { cn } from '@/lib/utils';

interface TimeRangeTabsProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<{
    value: string;
    label: string;
  }>;
  className?: string;
}

export function TimeRangeTabs({
  value,
  onChange,
  options,
  className,
}: TimeRangeTabsProps) {
  return (
    <div className={cn(
      "inline-flex items-center gap-1 p-1 bg-neutral-100 rounded-lg",
      className
    )}>
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200",
            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-neutral-100",
            value === option.value
              ? "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
          )}
          aria-pressed={value === option.value}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

import React from 'react';
import { cn } from '@/lib/utils';
import { MoreHorizontal } from 'lucide-react';

interface CardShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  showMenu?: boolean;
  onMenuClick?: () => void;
  className?: string;
  contentClassName?: string;
}

export function CardShell({
  children,
  title,
  subtitle,
  action,
  showMenu = false,
  onMenuClick,
  className,
  contentClassName,
}: CardShellProps) {
  return (
    <div className={cn(
      "bg-white rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow duration-200",
      className
    )}>
      {(title || action || showMenu) && (
        <div className="flex items-start justify-between p-6 pb-4">
          <div className="flex-1">
            {title && (
              <h3 className="text-lg font-semibold text-neutral-900 leading-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-neutral-600 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {action}
            {showMenu && (
              <button
                onClick={onMenuClick}
                className="p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-50 rounded-lg transition-colors"
                aria-label="More options"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
      <div className={cn(
        title || action || showMenu ? "px-6 pb-6" : "p-6",
        contentClassName
      )}>
        {children}
      </div>
    </div>
  );
}

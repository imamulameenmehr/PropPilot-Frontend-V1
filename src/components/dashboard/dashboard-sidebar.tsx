import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Search, 
  Crown,
  LogOut
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/session/SessionProvider';
import { getNavigationSections } from '@/lib/rbac/navigation';

interface SidebarProps {
  currentPath?: string;
  isCollapsed?: boolean;
  className?: string;
}

// Navigation items are now dynamically generated based on user capabilities

export function DashboardSidebar({ 
  currentPath = '/dashboard', 
  isCollapsed = false,
  className 
}: SidebarProps) {
  const router = useRouter();
  const { sessionData, logout } = useSession();

  const handleLogout = () => {
    logout();
  };

  // Get role-based navigation sections
  const navSections = getNavigationSections(sessionData?.capabilities || []);

  return (
    <div className={cn(
      "fixed left-0 top-0 h-full bg-slate-800 transition-all duration-300",
      isCollapsed ? "w-20" : "w-66",
      className
    )}>
      {/* Brand Header */}
      <div className="h-16 flex items-center px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-slate-800 font-bold text-lg">P</span>
          </div>
          {!isCollapsed && (
            <span className="text-xl font-bold text-white">PropPilot</span>
          )}
        </div>
      </div>

      {/* Search */}
      {!isCollapsed && (
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search"
              className="w-full h-10 pl-10 pr-12 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-500"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <kbd className="px-1.5 py-0.5 text-xs font-medium text-slate-400 bg-slate-600 border border-slate-500 rounded">
                ⌘K
              </kbd>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2">
        <div className="space-y-4">
          {/* Main Navigation */}
          {navSections.main.length > 0 && (
            <div className="space-y-1">
              {navSections.main.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.href;
                
                return (
                  <button
                    key={item.href}
                    onClick={() => router.push(item.href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      "focus:outline-none",
                      isActive
                        ? "bg-teal-600 text-white"
                        : "text-slate-300 hover:bg-slate-700 hover:text-white"
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5",
                      isActive ? "text-white" : "text-slate-400"
                    )} />
                    {!isCollapsed && (
                      <span className="flex-1 text-left">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Admin Section */}
          {navSections.admin.length > 0 && (
            <div className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Administration
                </h3>
              )}
              {navSections.admin.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.href;
                
                return (
                  <button
                    key={item.href}
                    onClick={() => router.push(item.href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      "focus:outline-none",
                      isActive
                        ? "bg-teal-600 text-white"
                        : "text-slate-300 hover:bg-slate-700 hover:text-white"
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5",
                      isActive ? "text-white" : "text-slate-400"
                    )} />
                    {!isCollapsed && (
                      <span className="flex-1 text-left">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Vendor Section */}
          {navSections.vendor.length > 0 && (
            <div className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Vendor Portal
                </h3>
              )}
              {navSections.vendor.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.href;
                
                return (
                  <button
                    key={item.href}
                    onClick={() => router.push(item.href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      "focus:outline-none",
                      isActive
                        ? "bg-teal-600 text-white"
                        : "text-slate-300 hover:bg-slate-700 hover:text-white"
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5",
                      isActive ? "text-white" : "text-slate-400"
                    )} />
                    {!isCollapsed && (
                      <span className="flex-1 text-left">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Tenant Section */}
          {navSections.tenant.length > 0 && (
            <div className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  My Account
                </h3>
              )}
              {navSections.tenant.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.href;
                
                return (
                  <button
                    key={item.href}
                    onClick={() => router.push(item.href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      "focus:outline-none",
                      isActive
                        ? "bg-teal-600 text-white"
                        : "text-slate-300 hover:bg-slate-700 hover:text-white"
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5",
                      isActive ? "text-white" : "text-slate-400"
                    )} />
                    {!isCollapsed && (
                      <span className="flex-1 text-left">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Tools Section */}
          {navSections.tools.length > 0 && (
            <div className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Tools
                </h3>
              )}
              {navSections.tools.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.href;
                
                return (
                  <button
                    key={item.href}
                    onClick={() => router.push(item.href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      "focus:outline-none",
                      isActive
                        ? "bg-teal-600 text-white"
                        : "text-slate-300 hover:bg-slate-700 hover:text-white"
                    )}
                  >
                    <Icon className={cn(
                      "w-5 h-5",
                      isActive ? "text-white" : "text-slate-400"
                    )} />
                    {!isCollapsed && (
                      <span className="flex-1 text-left">{item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Logout Button */}
      <div className="p-4">
        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
            "text-slate-300 hover:bg-red-600 hover:text-white focus:outline-none",
            "border border-slate-600 hover:border-red-600"
          )}
        >
          <LogOut className="w-5 h-5" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Upgrade Card */}
      {!isCollapsed && (
        <div className="p-4 pt-0">
          <div className="bg-slate-700 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-white">
                  Upgrade Pro
                </h4>
                <p className="text-xs text-slate-400">
                  Discover the benefits of an upgraded account
                </p>
              </div>
            </div>
            <button className="w-full bg-teal-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-teal-700 transition-colors">
              Upgrade $25
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

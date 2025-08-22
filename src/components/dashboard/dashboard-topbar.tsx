import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Bell, HelpCircle, Menu, LogOut, Settings, User, ChevronDown } from 'lucide-react';
import { useSession } from '@/lib/session/SessionProvider';
import { useRouter } from 'next/navigation';

interface TopBarProps {
  title: string;
  subtitle?: string;
  onMenuClick?: () => void;
  className?: string;
}

export function DashboardTopBar({ 
  title, 
  subtitle, 
  onMenuClick,
  className 
}: TopBarProps) {
  const { sessionData, logout } = useSession();
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
  };

  const formatDate = () => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const getAvatarColor = (name?: string) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 
      'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ];
    const index = (name?.length || 0) % colors.length;
    return colors[index];
  };

  const formatUserRole = (role?: string) => {
    if (!role) return '';
    
    const roleMap: Record<string, string> = {
      'SUPER_ADMIN': 'Super Admin',
      'OWNER': 'Property Owner',
      'MANAGER': 'Property Manager',
      'TENANT': 'Tenant',
      'VENDOR': 'Vendor'
    };
    
    return roleMap[role] || role;
  };

  const user = sessionData?.user;

  return (
    <div className={cn(
      "h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-6",
      className
    )}>
      {/* Left Section */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-50 rounded-lg transition-colors"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 leading-tight">
            {title}
          </h1>
          <p className="text-sm text-neutral-500 leading-tight">
            {formatDate()}
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Help Button */}
        <button className="p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-50 rounded-lg transition-colors">
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* Notifications */}
        <button className="relative p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-50 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {/* User Avatar with Dropdown */}
        <div className="relative pl-3 border-l border-neutral-200">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-3 p-1 rounded-lg hover:bg-neutral-50 transition-colors"
          >
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium",
              getAvatarColor(user?.firstName)
            )}>
              {getInitials(user?.firstName, user?.lastName)}
            </div>
            
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-neutral-900">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-neutral-500">
                {formatUserRole(user?.role)}
              </p>
            </div>
            
            <ChevronDown className="w-4 h-4 text-neutral-400" />
          </button>

          {/* Dropdown Menu */}
          {showDropdown && (
            <>
              {/* Backdrop */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowDropdown(false)}
              />
              
              {/* Dropdown */}
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-neutral-200 py-2 z-20">
                <div className="px-4 py-3 border-b border-neutral-100">
                  <p className="text-sm font-medium text-neutral-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {user?.email}
                  </p>
                  <p className="text-xs text-blue-600 font-medium mt-1">
                    {formatUserRole(user?.role)}
                  </p>
                </div>
                
                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      router.push('/settings');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  
                  <hr className="my-1 border-neutral-100" />
                  
                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

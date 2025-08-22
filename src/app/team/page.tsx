'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { useSession } from '@/lib/session/SessionProvider';
import { cn } from '@/lib/utils';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreHorizontal, 
  Edit,
  Trash2,
  Users,
  Mail,
  Calendar,
  Crown,
  Shield,
  User,
  Briefcase,
  RefreshCw,
  X,
  Send,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TeamMember {
  id: string;
  role: string;
  joinedAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

interface PendingInvite {
  id: string;
  email: string;
  role: string;
  status: string;
  invitedBy: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  expiresAt: string;
}

interface Organization {
  id: string;
  name: string;
  members: TeamMember[];
  owner: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export default function TeamPage() {
  const router = useRouter();
  const { sessionData, can } = useSession();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Invite form state
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'MANAGER'
  });

  // Check permissions using actual backend RBAC capabilities
  const canInvite = can('invite:create');
  const canRemove = can('invite:delete');
  const canRead = can('user:list') || can('user:read');

  useEffect(() => {
    if (!canRead) {
      router.push('/dashboard');
      return;
    }
    fetchTeamData();
  }, [canRead, router]);

  const fetchTeamData = async () => {
    try {
      setIsLoading(true);
      await Promise.all([
        fetchOrganization(),
        fetchPendingInvites()
      ]);
    } catch (error) {
      console.error('Error fetching team data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOrganization = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch('/api/organizations/current', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data?.organization) {
          setOrganization(data.data.organization);
        }
      } else {
        console.error('Failed to fetch organization');
      }
    } catch (error) {
      console.error('Error fetching organization:', error);
    }
  };

  const fetchPendingInvites = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token || !canInvite) return;

      const response = await fetch('/api/invites', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setPendingInvites(Array.isArray(data) ? data : []);
      } else {
        console.error('Failed to fetch pending invites');
      }
    } catch (error) {
      console.error('Error fetching pending invites:', error);
    }
  };

  const handleInviteUser = async () => {
    if (!inviteForm.email || !inviteForm.role) return;

    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch('/api/invites', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: inviteForm.email,
          role: inviteForm.role,
          // organizationId is now obtained from authenticated user's organization
        }),
      });

      if (response.ok) {
        setShowInviteModal(false);
        setInviteForm({ email: '', role: 'MANAGER' });
        await fetchPendingInvites();
      } else {
        const error = await response.json();
        console.error('Failed to send invite:', error);
      }
    } catch (error) {
      console.error('Error sending invite:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendInvite = async (inviteId: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch(`/api/invites/${inviteId}/resend`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        await fetchPendingInvites();
      } else {
        console.error('Failed to resend invite');
      }
    } catch (error) {
      console.error('Error resending invite:', error);
    }
  };

  const handleCancelInvite = async (inviteId: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const response = await fetch(`/api/invites/${inviteId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        await fetchPendingInvites();
      } else {
        console.error('Failed to cancel invite');
      }
    } catch (error) {
      console.error('Error canceling invite:', error);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER': return <Crown className="w-4 h-4" />;
      case 'MANAGER': return <Shield className="w-4 h-4" />;
      case 'VENDOR': return <Briefcase className="w-4 h-4" />;
      case 'TENANT': return <User className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'OWNER': return 'default';
      case 'MANAGER': return 'secondary';
      case 'VENDOR': return 'outline';
      case 'TENANT': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'expired': return 'text-red-600 bg-red-100';
      case 'accepted': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Filter team members
  const filteredMembers = organization?.members?.filter(member => {
    const matchesSearch = !searchQuery || 
      member.user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.user.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = !roleFilter || member.role === roleFilter;
    
    return matchesSearch && matchesRole;
  }) || [];

  // Available roles for invitation (based on user permissions)
  const getAvailableRoles = () => {
    if (sessionData?.role === 'OWNER') {
      return [
        { value: 'MANAGER', label: 'Manager' },
        { value: 'VENDOR', label: 'Vendor' }
      ];
    } else if (sessionData?.role === 'MANAGER') {
      return [
        { value: 'VENDOR', label: 'Vendor' }
      ];
    }
    return [];
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Team Management" currentPath="/team">
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between">
            <div className="h-8 bg-neutral-200 rounded w-48 animate-pulse"></div>
            <div className="h-10 bg-neutral-200 rounded w-32 animate-pulse"></div>
          </div>

          {/* Content Skeleton */}
          <div className="grid grid-cols-1 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-neutral-200 p-6 animate-pulse">
                <div className="space-y-4">
                  <div className="h-6 bg-neutral-200 rounded w-1/4"></div>
                  <div className="space-y-3">
                    {[...Array(3)].map((_, j) => (
                      <div key={j} className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-neutral-200 rounded-full"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                          <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Team Management" currentPath="/team">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">Team Management</h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage your organization members and invitations
            </p>
          </div>
          
          {canInvite && (
            <Button 
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Invite Member
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-white border border-neutral-200 rounded-lg text-sm placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Roles</option>
            <option value="OWNER">Owner</option>
            <option value="MANAGER">Manager</option>
            <option value="VENDOR">Vendor</option>
            <option value="TENANT">Tenant</option>
          </select>
        </div>

        {/* Current Team Members */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-neutral-600" />
                <h2 className="text-lg font-semibold text-neutral-900">Team Members</h2>
                <Badge variant="outline">{filteredMembers.length}</Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchTeamData}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {filteredMembers.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-900 mb-2">No team members found</h3>
                <p className="text-neutral-500 mb-6">
                  {searchQuery || roleFilter 
                    ? 'Try adjusting your search criteria'
                    : 'Start building your team by inviting members'
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Owner */}
                {organization?.owner && (
                  <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {organization.owner.firstName?.[0] || organization.owner.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-neutral-900">
                            {organization.owner.firstName} {organization.owner.lastName || organization.owner.email}
                          </h3>
                          <Badge variant="default" className="flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            Owner
                          </Badge>
                        </div>
                        <p className="text-sm text-neutral-600">{organization.owner.email}</p>
                      </div>
                    </div>
                    <div className="text-sm text-neutral-500">
                      Organization Owner
                    </div>
                  </div>
                )}

                {/* Other Members */}
                {filteredMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-neutral-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {member.user.firstName?.[0] || member.user.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-neutral-900">
                            {member.user.firstName} {member.user.lastName || member.user.email}
                          </h3>
                          <Badge variant={getRoleBadgeVariant(member.role)} className="flex items-center gap-1">
                            {getRoleIcon(member.role)}
                            {member.role}
                          </Badge>
                        </div>
                        <p className="text-sm text-neutral-600">{member.user.email}</p>
                        <p className="text-xs text-neutral-500">Joined {formatDate(member.joinedAt)}</p>
                      </div>
                    </div>
                    
                    {canRemove && member.user.id !== sessionData?.user?.id && (
                      <div className="relative group">
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                        
                        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                          <button
                            onClick={() => {
                              setSelectedMember(member);
                              setShowRemoveModal(true);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Invitations */}
        {canInvite && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-neutral-600" />
                <h2 className="text-lg font-semibold text-neutral-900">Pending Invitations</h2>
                <Badge variant="outline">{pendingInvites.length}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {pendingInvites.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">No pending invitations</h3>
                  <p className="text-neutral-500">All invited members have joined or invitations have expired</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingInvites.map((invite) => (
                    <div key={invite.id} className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                          <Clock className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-neutral-900">{invite.email}</h3>
                            <Badge variant={getRoleBadgeVariant(invite.role)} className="flex items-center gap-1">
                              {getRoleIcon(invite.role)}
                              {invite.role}
                            </Badge>
                            <span className={cn(
                              "px-2 py-1 text-xs font-medium rounded-md",
                              getStatusColor(invite.status)
                            )}>
                              {invite.status}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-600">
                            Invited by {invite.invitedBy.name} on {formatDate(invite.createdAt)}
                          </p>
                          <p className="text-xs text-neutral-500">
                            Expires {formatDate(invite.expiresAt)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleResendInvite(invite.id)}
                          className="flex items-center gap-2"
                        >
                          <Send className="w-4 h-4" />
                          Resend
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCancelInvite(invite.id)}
                          className="flex items-center gap-2 text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Invite Modal */}
        {showInviteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-neutral-900">Invite Team Member</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowInviteModal(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter email address"
                    className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Role
                  </label>
                  <select
                    value={inviteForm.role}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {getAvailableRoles().map(role => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex items-center gap-3 mt-6">
                <Button
                  onClick={handleInviteUser}
                  disabled={!inviteForm.email || isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting ? 'Sending...' : 'Send Invitation'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowInviteModal(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Remove Member Modal */}
        {showRemoveModal && selectedMember && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-neutral-900">Remove Team Member</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setShowRemoveModal(false);
                    setSelectedMember(null);
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="mb-6">
                <p className="text-neutral-600">
                  Are you sure you want to remove <strong>{selectedMember.user.firstName} {selectedMember.user.lastName || selectedMember.user.email}</strong> from your organization?
                </p>
                <p className="text-sm text-neutral-500 mt-2">
                  This action cannot be undone. They will lose access to all organization data.
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="destructive"
                  onClick={() => {
                    // TODO: Implement remove member functionality
                    setShowRemoveModal(false);
                    setSelectedMember(null);
                  }}
                  className="flex-1"
                >
                  Remove Member
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowRemoveModal(false);
                    setSelectedMember(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

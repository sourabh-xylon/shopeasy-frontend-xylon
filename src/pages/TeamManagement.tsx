import React, { useState, useEffect } from 'react';
import { useTenantId } from '../hooks/useTenantId';
import InviteModal from '../components/InviteModal'

interface TeamMember {
  initials: string;
  name: string;
  email: string;
  role: 'admin' | 'manager';
  status: 'active' | 'pending' | 'suspended';
  joined_date: string;
}

interface BusinessInfo {
  business_email: string;
  contact_no: string;
  website: string;
  brand_name: string;
  industry: string;
  country: string;
}

const API_BASE_URL = 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws';

const TeamManagement: React.FC = () => {
  const tenantId = useTenantId();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<TeamMember | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<'admin' | 'manager' | null>(null);

  const [formData, setFormData] = useState<BusinessInfo>({
    business_email: '',
    contact_no: '',
    website: '',
    brand_name: '',
    industry: '',
    country: '',
  });

  // GET CURRENT USER EMAIL
  const getCurrentUserEmail = () => {
    // Try multiple sources
    return localStorage.getItem('userEmail') || 
           localStorage.getItem('user_email') || 
           localStorage.getItem('email') || '';
  };

  // UPDATED - Use dedicated API to check role
  const checkCurrentUserRole = async () => {
    if (!tenantId) return;
    
    const currentEmail = getCurrentUserEmail();
    console.log('Checking role for:', currentEmail, 'in tenant:', tenantId); // DEBUG
    
    if (!currentEmail) {
      console.log('No email found in localStorage'); // DEBUG
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/check-user-role/${tenantId}/${encodeURIComponent(currentEmail)}`);
      const data = await response.json();
      
      console.log('Role check response:', data); // DEBUG
      
      if (response.ok) {
        setCurrentUserRole(data.role); // This will be 'admin' or 'manager' from database
      } else {
        console.log('Role check failed:', data);
        setCurrentUserRole(null);
      }
    } catch (error) {
      console.error('Error checking user role:', error);
      setCurrentUserRole(null);
    }
  };

  // Fetch team members
  const fetchTeamMembers = async () => {
    if (!tenantId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/team-members/${tenantId}`);
      const data = await response.json();
      
      if (response.ok) {
        setTeamMembers(data.team_members || []);
      } else {
        setErrorMessage('Failed to fetch team members');
      }
    } catch (error) {
      setErrorMessage('Error fetching team members');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Edit role function
  const handleEditRole = async (member: TeamMember, newRole: 'admin' | 'manager') => {
    if (!tenantId) return;
    
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/edit-user-role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: tenantId,
          user_email: member.email,
          new_role: newRole,
          admin_email: getCurrentUserEmail()
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setSuccessMessage(`Role updated to ${newRole} successfully`);
        fetchTeamMembers();
        checkCurrentUserRole(); // Refresh current user role too
        setEditingMember(null);
        setTimeout(() => setSuccessMessage(''), 5000);
      } else {
        setErrorMessage(data.detail || 'Failed to update role');
      }
    } catch (error) {
      setErrorMessage('Error updating role');
    } finally {
      setSaving(false);
    }
  };

  // Remove user function
  const handleRemoveUser = async (member: TeamMember) => {
    if (!tenantId) return;
    
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/remove-user`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: tenantId,
          user_email: member.email,
          admin_email: getCurrentUserEmail()
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setSuccessMessage(`User ${member.email} removed successfully`);
        fetchTeamMembers();
        setShowDeleteConfirm(null);
        setTimeout(() => setSuccessMessage(''), 5000);
      } else {
        setErrorMessage(data.detail || 'Failed to remove user');
      }
    } catch (error) {
      setErrorMessage('Error removing user');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
    checkCurrentUserRole();
  }, [tenantId]);

  // DEBUG: Add this temporarily to see what's happening
  useEffect(() => {
    console.log('Current user role state:', currentUserRole);
    console.log('Show invite button?', currentUserRole === 'admin');
  }, [currentUserRole]);

  // Get role permissions
  const getRolePermissions = (role: string) => {
    if (role === 'admin') {
      return [
        'Full Access',
        'Billing',
        'Team Management', 
        'AI Settings',
        'Analytics',
        'Lead Management',
        'Product Catalog'
      ];
    }
    return [
      'AI Settings',
      'Analytics', 
      'Lead Management',
      'Product Catalog'
    ];
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
            <p className="text-gray-600 mt-2">Manage your team members and their access permissions</p>
          </div>
          {/* CONDITIONAL INVITE BUTTON - Only show for admins */}
          {currentUserRole === 'admin' && (
            <button
              onClick={() => setShowInviteModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Invite Member
            </button>
          )}
        </div>

        {/* Rest of your component stays exactly the same... */}
        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Team Members */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Team Members</h2>
                <p className="text-gray-600 text-sm">Manage your team members and their roles</p>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-500 mt-2">Loading team members...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {teamMembers.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold text-sm">{member.initials}</span>
                        </div>
                        
                        <div>
                          <h3 className="font-medium text-gray-900">{member.name}</h3>
                          <p className="text-sm text-gray-500">{member.email}</p>
                          <p className="text-xs text-gray-400">Joined {member.joined_date}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                          member.role === 'admin' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {member.role}
                        </span>
                        
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                          member.status === 'active' 
                            ? 'bg-green-100 text-green-700' 
                            : member.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {member.status}
                        </span>

                        {/* CONDITIONAL ACTION BUTTONS - Only show for admins */}
                        {currentUserRole === 'admin' && (
                          <div className="flex gap-2">
                            <button 
                              onClick={() => setEditingMember(member)}
                              className="p-2 text-gray-400 hover:text-blue-600"
                              title="Edit Role"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button 
                              onClick={() => setShowDeleteConfirm(member)}
                              className="p-2 text-gray-400 hover:text-red-600"
                              title="Remove User"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Role Permissions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Role Permissions</h2>
              <p className="text-gray-600 text-sm">Overview of what each role can access</p>
            </div>

            <div className="space-y-6">
              {/* Admin Role */}
              <div className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span className="font-medium text-purple-700">admin</span>
                </div>
                <ul className="space-y-2">
                  {getRolePermissions('admin').map((permission, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                      {permission}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Manager Role */}
              <div className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="font-medium text-blue-700">manager</span>
                </div>
                <ul className="space-y-2">
                  {getRolePermissions('manager').map((permission, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                      {permission}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* All your modals stay the same... */}
        {/* Edit Role Modal */}
        {editingMember && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-md">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Edit Role</h2>
                <button onClick={() => setEditingMember(null)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6">
                <p className="mb-4">Change role for <strong>{editingMember.email}</strong></p>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEditRole(editingMember, 'manager')}
                    disabled={saving}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      editingMember.role === 'manager' 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Manager
                  </button>
                  <button
                    onClick={() => handleEditRole(editingMember, 'admin')}
                    disabled={saving}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      editingMember.role === 'admin' 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Admin
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-md">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Remove User</h2>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to remove <strong>{showDeleteConfirm.email}</strong> from the team?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleRemoveUser(showDeleteConfirm)}
                    disabled={saving}
                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Invite Modal */}
        {showInviteModal && currentUserRole === 'admin' && (
          <InviteModal 
            onClose={() => setShowInviteModal(false)}
            onSuccess={(message: string) => {
              setSuccessMessage(message);
              fetchTeamMembers();
              setTimeout(() => setSuccessMessage(''), 5000);
            }}
            onError={(message: string) => setErrorMessage(message)}
            tenantId={tenantId}
          />
        )}
      </div>
    </div>
  );
};

export default TeamManagement;

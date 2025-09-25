import React, { useState, useEffect } from 'react';
import { X, Users, Check, Plus, Trash2 } from 'lucide-react';
import { useAllUsers, useStoryPermissions } from '../hooks/useFirestore';
import { useAuth } from '../contexts/AuthContext';
import { MOCK_STORY_PERMISSIONS, getUserPermissionsForStory, hasStoryPermission } from '../data/mockData';

const StoryPermissionsModal = ({ isOpen, onClose, story = null }) => {
  const { currentUser } = useAuth();
  const { documents: allUsers, loading: usersLoading } = useAllUsers();
  const { grantStoryAccess, revokeStoryAccess, loading } = useStoryPermissions();
  
  const [storyPermissions, setStoryPermissions] = useState([]);
  const [notification, setNotification] = useState(null);

  // Load story permissions when modal opens or story changes
  useEffect(() => {
    if (story && isOpen) {
      const permissions = getUserPermissionsForStory(story.id);
      setStoryPermissions(permissions);
    }
  }, [story, isOpen]);

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle granting access to a user
  const handleGrantAccess = async (userId) => {
    if (!story || currentUser?.role !== 'admin') return;

    try {
      await grantStoryAccess(userId, story.id);
      
      // Update local state
      const permissions = getUserPermissionsForStory(story.id);
      setStoryPermissions(permissions);
      
      const user = allUsers.find(u => u.uid === userId);
      showNotification(`Access granted to ${user?.displayName || 'user'}`);
    } catch (error) {
      console.error('Error granting access:', error);
      showNotification('Failed to grant access. Please try again.', 'error');
    }
  };

  // Handle revoking access from a user
  const handleRevokeAccess = async (userId) => {
    if (!story || currentUser?.role !== 'admin') return;

    try {
      await revokeStoryAccess(userId, story.id);
      
      // Update local state
      const permissions = getUserPermissionsForStory(story.id);
      setStoryPermissions(permissions);
      
      const user = allUsers.find(u => u.uid === userId);
      showNotification(`Access revoked from ${user?.displayName || 'user'}`);
    } catch (error) {
      console.error('Error revoking access:', error);
      showNotification('Failed to revoke access. Please try again.', 'error');
    }
  };

  // Check if user has access to the story
  const userHasAccess = (userId) => {
    return hasStoryPermission(userId, story?.id, 'user');
  };

  // Filter users (exclude admins as they have access to everything)
  const regularUsers = allUsers?.filter(user => user.role === 'user') || [];

  if (!isOpen || !story) return null;

  // Only admins can access this modal
  if (currentUser?.role !== 'admin') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Access Denied</h2>
            <p className="text-gray-600 mb-4">Only administrators can manage story permissions.</p>
            <button
              onClick={onClose}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Users className="h-6 w-6 text-indigo-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Story Permissions</h2>
              <p className="text-sm text-gray-600">{story.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mx-6 mt-4 p-3 rounded-lg ${
            notification.type === 'error' 
              ? 'bg-red-50 text-red-700 border border-red-200' 
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {notification.message}
          </div>
        )}

        {/* Content */}
        <div className="p-6">
          {/* Admin Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
              </div>
              <div>
                <p className="text-sm text-blue-800">
                  <strong>Admin Access:</strong> As an administrator, you have access to all stories by default. 
                  Use this panel to grant access to regular users.
                </p>
              </div>
            </div>
          </div>

          {/* Users List */}
          <div className="space-y-3">
            <h3 className="text-lg font-medium text-gray-900 mb-4">User Access Management</h3>
            
            {usersLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading users...</p>
              </div>
            ) : regularUsers.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No regular users found.</p>
              </div>
            ) : (
              regularUsers.map((user) => {
                const hasAccess = userHasAccess(user.uid);
                
                return (
                  <div
                    key={user.uid}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={user.avatarUrl}
                        alt={user.displayName}
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{user.displayName}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      {hasAccess ? (
                        <>
                          <div className="flex items-center space-x-2 text-green-600">
                            <Check className="h-4 w-4" />
                            <span className="text-sm font-medium">Has Access</span>
                          </div>
                          <button
                            onClick={() => handleRevokeAccess(user.uid)}
                            disabled={loading}
                            className="flex items-center space-x-1 px-3 py-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="text-sm">Revoke</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-gray-500">No Access</span>
                          <button
                            onClick={() => handleGrantAccess(user.uid)}
                            disabled={loading}
                            className="flex items-center space-x-1 px-3 py-1 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Plus className="h-4 w-4" />
                            <span className="text-sm">Grant</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Summary */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Access Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Users with Access:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {storyPermissions.length + 1} {/* +1 for admin */}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Regular Users:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {storyPermissions.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoryPermissionsModal;
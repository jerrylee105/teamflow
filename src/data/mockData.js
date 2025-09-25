// Mock data for RBAC system demonstration
// This file contains all mock data including users, stories, tasks, and permissions

// Mock Users (already defined in AuthContext, but included here for reference)
export const MOCK_USERS = {
  'toan.diep@kdi.edu.vn': {
    id: 'admin-user-001',
    uid: 'admin-user-001',
    email: 'toan.diep@kdi.edu.vn',
    displayName: 'Toan Diep',
    role: 'admin',
    avatarUrl: 'https://ui-avatars.com/api/?name=Toan+Diep&background=6366f1&color=fff'
  },
  'diepphuctoan@gmail.com': {
    id: 'regular-user-001',
    uid: 'regular-user-001',
    email: 'diepphuctoan@gmail.com',
    displayName: 'Phuc Toan',
    role: 'user',
    avatarUrl: 'https://ui-avatars.com/api/?name=Phuc+Toan&background=10b981&color=fff'
  }
};

// Mock Stories
export const MOCK_STORIES = [];

// Mock Tasks
export const MOCK_TASKS = [];

// Mock Story Permissions
// This defines which users have access to which stories
// Admin users have access to all stories by default (handled in logic)
// Regular users only have access to stories listed here
export const MOCK_STORY_PERMISSIONS = [];

// Helper functions for role-based data filtering
export const getStoriesForUser = (userRole, userId) => {
  if (userRole === 'admin') {
    return MOCK_STORIES;
  }
  
  // For regular users, only return stories they have permission to access
  const userPermissions = MOCK_STORY_PERMISSIONS.filter(perm => perm.userId === userId);
  const allowedStoryIds = userPermissions.map(perm => perm.storyId);
  
  return MOCK_STORIES.filter(story => allowedStoryIds.includes(story.id));
};

export const getTasksForUser = (userRole, userId) => {
  if (userRole === 'admin') {
    return MOCK_TASKS;
  }
  
  // For regular users, only return tasks from stories they have access to
  const userPermissions = MOCK_STORY_PERMISSIONS.filter(perm => perm.userId === userId);
  const allowedStoryIds = userPermissions.map(perm => perm.storyId);
  
  return MOCK_TASKS.filter(task => 
    task.storyId === null || // Tasks without stories are visible to all
    allowedStoryIds.includes(task.storyId)
  );
};

export const getUserPermissionsForStory = (storyId) => {
  return MOCK_STORY_PERMISSIONS.filter(perm => perm.storyId === storyId);
};

export const hasStoryPermission = (userId, storyId, userRole) => {
  if (userRole === 'admin') {
    return true;
  }
  
  return MOCK_STORY_PERMISSIONS.some(perm => 
    perm.userId === userId && perm.storyId === storyId
  );
};

// Function to add/remove story permissions (for admin use)
export const addStoryPermission = (userId, storyId, grantedBy) => {
  const newPermission = {
    id: `perm-${Date.now()}`,
    userId,
    storyId,
    grantedBy,
    grantedAt: new Date()
  };
  
  // Check if permission already exists
  const existingIndex = MOCK_STORY_PERMISSIONS.findIndex(
    perm => perm.userId === userId && perm.storyId === storyId
  );
  
  if (existingIndex === -1) {
    MOCK_STORY_PERMISSIONS.push(newPermission);
  }
  
  return newPermission;
};

export const removeStoryPermission = (userId, storyId) => {
  const index = MOCK_STORY_PERMISSIONS.findIndex(
    perm => perm.userId === userId && perm.storyId === storyId
  );
  
  if (index !== -1) {
    MOCK_STORY_PERMISSIONS.splice(index, 1);
    return true;
  }
  
  return false;
};

// Mock CRUD operations for tasks
export const addMockTask = (taskData) => {
  const newTask = {
    id: `task-${Date.now()}`,
    ...taskData,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  MOCK_TASKS.push(newTask);
  return newTask;
};

export const updateMockTask = (taskId, updates) => {
  const index = MOCK_TASKS.findIndex(task => task.id === taskId);
  
  if (index !== -1) {
    MOCK_TASKS[index] = {
      ...MOCK_TASKS[index],
      ...updates,
      updatedAt: new Date()
    };
    return MOCK_TASKS[index];
  }
  
  throw new Error('Task not found');
};

export const deleteMockTask = (taskId) => {
  const index = MOCK_TASKS.findIndex(task => task.id === taskId);
  
  if (index !== -1) {
    MOCK_TASKS.splice(index, 1);
    return true;
  }
  
  throw new Error('Task not found');
};

// Mock CRUD operations for stories
export const addMockStory = (storyData) => {
  const newStory = {
    id: `story-${Date.now()}`,
    ...storyData,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  MOCK_STORIES.push(newStory);
  return newStory;
};

export const updateMockStory = (storyId, updates) => {
  const index = MOCK_STORIES.findIndex(story => story.id === storyId);
  
  if (index !== -1) {
    MOCK_STORIES[index] = {
      ...MOCK_STORIES[index],
      ...updates,
      updatedAt: new Date()
    };
    return MOCK_STORIES[index];
  }
  
  throw new Error('Story not found');
};

export const deleteMockStory = (storyId) => {
  const index = MOCK_STORIES.findIndex(story => story.id === storyId);
  
  if (index !== -1) {
    MOCK_STORIES.splice(index, 1);
    return true;
  }
  
  throw new Error('Story not found');
};
import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, Filter, Search, Calendar, User, Flag, CheckCircle, Users } from 'lucide-react';
import { format } from 'date-fns';
import StoryPermissionsModal from '../components/StoryPermissionsModal';
import InlineAssigneeSelect from '../components/InlineAssigneeSelect';
import InlineDatePicker from '../components/InlineDatePicker';
import InlinePrioritySelect from '../components/InlinePrioritySelect';
import InlineStatusSelect from '../components/InlineStatusSelect';
import { useAuth } from '../contexts/AuthContext';

const ListView = ({ tasks = [], stories = [], users = [], onTaskClick, onStoryClick, onTaskUpdate, showAssigneeFilter = true }) => {
  const { currentUser } = useAuth();
  const [sortField, setSortField] = useState('title');
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [storyFilter, setStoryFilter] = useState('all');
  const [collapsedStories, setCollapsedStories] = useState(new Set());
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [selectedStoryForPermissions, setSelectedStoryForPermissions] = useState(null);

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon
  const getSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      // Search filter
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (task.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      // Status filter
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      
      // Assignee filter
      const matchesAssignee = assigneeFilter === 'all' || task.assigneeId === assigneeFilter;
      
      // Story filter
      const matchesStory = storyFilter === 'all' || task.storyId === storyFilter;
      
      return matchesSearch && matchesStatus && matchesAssignee && matchesStory;
    });

    // Sort tasks
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle special cases
      if (sortField === 'assignee') {
        const aUser = users.find(u => u.id === a.assigneeId || u.uid === a.assigneeId);
        const bUser = users.find(u => u.id === b.assigneeId || u.uid === b.assigneeId);
        aValue = aUser?.displayName || '';
        bValue = bUser?.displayName || '';
      } else if (sortField === 'story') {
        const aStory = stories.find(s => s.id === a.storyId);
        const bStory = stories.find(s => s.id === b.storyId);
        aValue = aStory?.title || '';
        bValue = bStory?.title || '';
      } else if (sortField === 'deadline') {
        aValue = a.deadline ? new Date(a.deadline.toDate ? a.deadline.toDate() : a.deadline) : new Date(0);
        bValue = b.deadline ? new Date(b.deadline.toDate ? b.deadline.toDate() : b.deadline) : new Date(0);
      }

      // Convert to string for comparison if not already
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [tasks, searchTerm, statusFilter, assigneeFilter, storyFilter, sortField, sortDirection, users, stories]);

  // Group tasks by story
  const groupedTasks = useMemo(() => {
    const groups = {};
    
    filteredAndSortedTasks.forEach(task => {
      const storyId = task.storyId || 'no-story';
      if (!groups[storyId]) {
        groups[storyId] = [];
      }
      groups[storyId].push(task);
    });

    return groups;
  }, [filteredAndSortedTasks]);

  // Toggle story collapse
  const toggleStoryCollapse = (storyId) => {
    const newCollapsed = new Set(collapsedStories);
    if (newCollapsed.has(storyId)) {
      newCollapsed.delete(storyId);
    } else {
      newCollapsed.add(storyId);
    }
    setCollapsedStories(newCollapsed);
  };

  // Handle permissions modal
  const handleOpenPermissions = (story) => {
    setSelectedStoryForPermissions(story);
    setIsPermissionsModalOpen(true);
  };

  const handleClosePermissions = () => {
    setIsPermissionsModalOpen(false);
    setSelectedStoryForPermissions(null);
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'text-red-600';
      case 'High': return 'text-orange-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Done': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'In Review': return 'bg-yellow-100 text-yellow-800';
      case 'To Do': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Format deadline
  const formatDeadline = (deadline) => {
    if (!deadline) return '-';
    try {
      const date = deadline.toDate ? deadline.toDate() : new Date(deadline);
      return format(date, 'MMM dd, yyyy');
    } catch (error) {
      return '-';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Filters */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Done">Done</option>
          </select>

          {/* Assignee Filter */}
          {showAssigneeFilter && (
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Assignees</option>
              {users.map(user => (
                <option key={user.id} value={user.uid || user.id}>
                  {user.displayName}
                </option>
              ))}
            </select>
          )}

          {/* Story Filter */}
          <select
            value={storyFilter}
            onChange={(e) => setStoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Stories</option>
            <option value="no-story">No Story</option>
            {stories.map(story => (
              <option key={story.id} value={story.id}>
                {story.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Header */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-12 gap-4 px-4 py-3 text-sm font-medium text-gray-700">
          <div className="col-span-4">
            <button
              onClick={() => handleSort('title')}
              className="flex items-center space-x-1 hover:text-gray-900"
            >
              <span>Task Name</span>
              <span className="text-xs">{getSortIcon('title')}</span>
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={() => handleSort('assignee')}
              className="flex items-center space-x-1 hover:text-gray-900"
            >
              <User className="h-4 w-4" />
              <span>Assignee</span>
              <span className="text-xs">{getSortIcon('assignee')}</span>
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={() => handleSort('deadline')}
              className="flex items-center space-x-1 hover:text-gray-900"
            >
              <Calendar className="h-4 w-4" />
              <span>Due Date</span>
              <span className="text-xs">{getSortIcon('deadline')}</span>
            </button>
          </div>
          <div className="col-span-1">
            <button
              onClick={() => handleSort('priority')}
              className="flex items-center space-x-1 hover:text-gray-900"
            >
              <Flag className="h-4 w-4" />
              <span>Priority</span>
              <span className="text-xs">{getSortIcon('priority')}</span>
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={() => handleSort('status')}
              className="flex items-center space-x-1 hover:text-gray-900"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Status</span>
              <span className="text-xs">{getSortIcon('status')}</span>
            </button>
          </div>
          <div className="col-span-1">
            <button
              onClick={() => handleSort('story')}
              className="flex items-center space-x-1 hover:text-gray-900"
            >
              <span>Story</span>
              <span className="text-xs">{getSortIcon('story')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto">
        {Object.entries(groupedTasks).map(([storyId, storyTasks]) => {
          const story = stories.find(s => s.id === storyId);
          const isCollapsed = collapsedStories.has(storyId);
          const storyTitle = storyId === 'no-story' ? 'No Story' : (story?.title || 'Unknown Story');

          return (
            <div key={storyId} className="border-b border-gray-200">
              {/* Story Header */}
              <div 
                className="bg-gray-50 px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                onClick={() => toggleStoryCollapse(storyId)}
              >
                <div className="flex items-center space-x-2">
                  {isCollapsed ? (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                  <div className="flex items-center space-x-2">
                    {story && (
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: story.color }}
                      />
                    )}
                    <span className="font-medium text-gray-900">{storyTitle}</span>
                    <span className="text-sm text-gray-500">({storyTasks.length} tasks)</span>
                  </div>
                </div>
                {story && (
                  <div className="flex items-center space-x-2">
                    {/* Permissions Button - Admin Only */}
                    {currentUser?.role === 'admin' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenPermissions(story);
                        }}
                        className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-700 hover:bg-gray-200 px-2 py-1 rounded transition-colors"
                        title="Manage Story Permissions"
                      >
                        <Users className="h-4 w-4" />
                        <span className="hidden sm:inline">Permissions</span>
                      </button>
                    )}
                    
                    {/* Edit Story Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStoryClick?.(story);
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-700"
                    >
                      Edit Story
                    </button>
                  </div>
                )}
              </div>

              {/* Tasks */}
              {!isCollapsed && (
                <div>
                  {storyTasks.map((task) => {
                    const assignee = users.find(u => u.id === task.assigneeId || u.uid === task.assigneeId);
                    const isOverdue = task.deadline && new Date(task.deadline.toDate ? task.deadline.toDate() : task.deadline) < new Date();

                    return (
                      <div
                        key={task.id}
                        className="grid grid-cols-12 gap-4 px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                      >
                        {/* Task Name */}
                        <div 
                          className="col-span-4 cursor-pointer"
                          onClick={() => onTaskClick?.(task)}
                        >
                          <div className="font-medium text-gray-900">{task.title}</div>
                          {task.description && (
                            <div className="text-sm text-gray-500 truncate">{task.description}</div>
                          )}
                        </div>

                        {/* Assignee */}
                        <div className="col-span-2 flex items-center">
                          <InlineAssigneeSelect
                            task={task}
                            users={users}
                            onUpdate={onTaskUpdate}
                          />
                        </div>

                        {/* Due Date */}
                        <div className="col-span-2 flex items-center">
                          <InlineDatePicker
                            task={task}
                            onUpdate={onTaskUpdate}
                          />
                        </div>

                        {/* Priority */}
                        <div className="col-span-1 flex items-center">
                          <InlinePrioritySelect
                            task={task}
                            onUpdate={onTaskUpdate}
                          />
                        </div>

                        {/* Status */}
                        <div className="col-span-2 flex items-center">
                          <InlineStatusSelect
                            task={task}
                            onUpdate={onTaskUpdate}
                          />
                        </div>

                        {/* Story */}
                        <div className="col-span-1 flex items-center">
                          {story && (
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: story.color }}
                              title={story.title}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Empty State */}
        {filteredAndSortedTasks.length === 0 && (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="text-gray-400 text-lg mb-2">No tasks found</div>
              <div className="text-gray-500 text-sm">Try adjusting your filters or search term</div>
            </div>
          </div>
        )}
      </div>

      {/* Story Permissions Modal */}
      <StoryPermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={handleClosePermissions}
        story={selectedStoryForPermissions}
      />
    </div>
  );
};

export default ListView;
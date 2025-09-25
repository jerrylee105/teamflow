import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { useFirestore } from '../hooks/useFirestore';
import { useAuth } from '../contexts/AuthContext';

const TaskModal = ({ isOpen, onClose, task = null, users = [], stories = [], autoAssignToCurrentUser = false }) => {
  const { currentUser } = useAuth();
  const { addDocument, updateDocument, deleteDocument, loading } = useFirestore('tasks');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    parentId: '',
    storyId: '',
    assigneeId: autoAssignToCurrentUser ? currentUser?.uid || '' : '',
    priority: 'Medium',
    deadline: '',
    estimate: '',
    timeSpent: '',
    status: 'To Do'
  });

  const [errors, setErrors] = useState({});
  const [notification, setNotification] = useState(null);

  // Initialize form data when task changes
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        parentId: task.parentId || '',
        storyId: task.storyId || '',
        assigneeId: task.assigneeId || '',
        priority: task.priority || 'Medium',
        deadline: task.deadline ? formatDateForInput(task.deadline) : '',
        estimate: task.estimate || '',
        timeSpent: task.timeSpent || '',
        status: task.status || 'To Do'
      });
    } else {
      setFormData({
        title: '',
        description: '',
        parentId: '',
        storyId: '',
        assigneeId: autoAssignToCurrentUser && currentUser ? currentUser.uid : '',
        priority: 'Medium',
        deadline: '',
        estimate: '',
        timeSpent: '',
        status: 'To Do'
      });
    }
    setErrors({});
    setNotification(null);
  }, [task, isOpen, autoAssignToCurrentUser, currentUser]);

  // Additional effect to handle auto-assignment when currentUser becomes available
  useEffect(() => {
    if (autoAssignToCurrentUser && currentUser && !task && isOpen) {
      setFormData(prev => ({
        ...prev,
        assigneeId: currentUser.uid
      }));
    }
  }, [autoAssignToCurrentUser, currentUser, task, isOpen]);

  // Format date for input field
  const formatDateForInput = (date) => {
    if (!date) return '';
    try {
      const d = date.toDate ? date.toDate() : new Date(date);
      return d.toISOString().split('T')[0];
    } catch (error) {
      return '';
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.assigneeId) {
      newErrors.assigneeId = 'Assignee is required';
    }
    
    if (formData.estimate && isNaN(formData.estimate)) {
      newErrors.estimate = 'Estimate must be a number';
    }
    
    if (formData.timeSpent && isNaN(formData.timeSpent)) {
      newErrors.timeSpent = 'Time spent must be a number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const taskData = {
        ...formData,
        deadline: formData.deadline ? new Date(formData.deadline) : null,
        estimate: formData.estimate ? parseFloat(formData.estimate) : 0,
        timeSpent: formData.timeSpent ? parseFloat(formData.timeSpent) : 0,
        creatorId: currentUser.uid
      };

      console.log('TaskModal - Saving task with data:', taskData);
      console.log('TaskModal - assigneeId being saved:', taskData.assigneeId);
      console.log('TaskModal - currentUser.uid:', currentUser.uid);

      if (task) {
        // Update existing task
        await updateDocument(task.id, taskData);
        showNotification('Task updated successfully!');
      } else {
        // Create new task
        await addDocument(taskData);
        showNotification('Task created successfully!');
      }
      
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      console.error('Error saving task:', error);
      showNotification('Failed to save task. Please try again.', 'error');
    }
  };

  // Handle task deletion
  const handleDelete = async () => {
    if (!task || !window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await deleteDocument(task.id);
      showNotification('Task deleted successfully!');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      console.error('Error deleting task:', error);
      showNotification('Failed to delete task. Please try again.', 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {task ? 'Edit Task' : 'Create New Task'}
          </h2>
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
              ? 'bg-red-100 text-red-700 border border-red-200' 
              : 'bg-green-100 text-green-700 border border-green-200'
          }`}>
            {notification.message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter task title"
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Enter task description"
            />
          </div>

          {/* Story Assignment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assign to Story
            </label>
            <select
              name="storyId"
              value={formData.storyId}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">No Story</option>
              {stories.map(story => (
                <option key={story.id} value={story.id}>
                  {story.title}
                </option>
              ))}
            </select>
            <p className="mt-1 text-sm text-gray-500">
              Select a story to group this task under a larger project or epic.
            </p>
          </div>

          {/* Assignee and Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assignee *
              </label>
              <select
                name="assigneeId"
                value={formData.assigneeId}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                  errors.assigneeId ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select assignee</option>
                {users.map(user => (
                  <option key={user.id} value={user.uid || user.id}>
                    {user.displayName}
                  </option>
                ))}
              </select>
              {errors.assigneeId && <p className="mt-1 text-sm text-red-600">{errors.assigneeId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="In Review">In Review</option>
                <option value="Done">Done</option>
              </select>
            </div>
          </div>

          {/* Priority and Deadline */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deadline
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Estimate and Time Spent */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estimate (hours)
              </label>
              <input
                type="number"
                name="estimate"
                value={formData.estimate}
                onChange={handleChange}
                min="0"
                step="0.5"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                  errors.estimate ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0"
              />
              {errors.estimate && <p className="mt-1 text-sm text-red-600">{errors.estimate}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Spent (hours)
              </label>
              <input
                type="number"
                name="timeSpent"
                value={formData.timeSpent}
                onChange={handleChange}
                min="0"
                step="0.5"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                  errors.timeSpent ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0"
              />
              {errors.timeSpent && <p className="mt-1 text-sm text-red-600">{errors.timeSpent}</p>}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <div>
              {task && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{task ? 'Update' : 'Create'} Task</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
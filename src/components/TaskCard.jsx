import React from 'react';
import { Clock, User, Calendar, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

const TaskCard = ({ task, onClick, isDragging = false, users = [] }) => {
  // Get priority color classes
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Urgent':
        return 'border-l-red-500 bg-red-50';
      case 'High':
        return 'border-l-orange-500 bg-orange-50';
      case 'Medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'Low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  // Get priority badge color
  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case 'Urgent':
        return 'bg-red-100 text-red-800';
      case 'High':
        return 'bg-orange-100 text-orange-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };



  // Find assignee user (check both id and uid for compatibility)
  const assignee = users.find(user => user.id === task.assigneeId || user.uid === task.assigneeId);

  // Format deadline
  const formatDeadline = (deadline) => {
    if (!deadline) return null;
    
    try {
      const date = deadline.toDate ? deadline.toDate() : new Date(deadline);
      return format(date, 'MMM dd, yyyy');
    } catch (error) {
      return null;
    }
  };

  const deadlineText = formatDeadline(task.deadline);
  const isOverdue = task.deadline && new Date(task.deadline.toDate ? task.deadline.toDate() : task.deadline) < new Date();

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-lg shadow-sm border-l-4 p-4 cursor-pointer transition-all duration-200
        hover:shadow-md hover:scale-[1.02] 
        ${getPriorityColor(task.priority)}
        ${isDragging ? 'opacity-50 rotate-2' : ''}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-gray-600 text-xs line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-3">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadgeColor(task.priority)}`}>
          {task.priority}
        </span>
      </div>

      {/* Assignee */}
      {assignee && (
        <div className="flex items-center space-x-2 mb-3">
          <User className="h-3 w-3 text-gray-400" />
          <div className="flex items-center space-x-2">
            <img
              src={assignee.avatarUrl}
              alt={assignee.displayName}
              className="h-5 w-5 rounded-full"
            />
            <span className="text-xs text-gray-600 truncate">
              {assignee.displayName}
            </span>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        {/* Deadline */}
        {deadlineText && (
          <div className={`flex items-center space-x-1 ${isOverdue ? 'text-red-600' : ''}`}>
            <Calendar className="h-3 w-3" />
            <span>{deadlineText}</span>
            {isOverdue && <AlertCircle className="h-3 w-3" />}
          </div>
        )}

        {/* Time tracking */}
        {(task.estimate || task.timeSpent) && (
          <div className="flex items-center space-x-1">
            <Clock className="h-3 w-3" />
            <span>
              {task.timeSpent || 0}h / {task.estimate || 0}h
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
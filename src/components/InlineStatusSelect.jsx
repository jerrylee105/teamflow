import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';

const InlineStatusSelect = ({ task, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const selectRef = useRef(null);

  const statuses = ['To Do', 'In Progress', 'In Review', 'Done'];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Done': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'In Review': return 'bg-yellow-100 text-yellow-800';
      case 'To Do': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  useEffect(() => {
    if (isEditing && selectRef.current) {
      selectRef.current.focus();
    }
  }, [isEditing]);

  const handleClick = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleChange = async (e) => {
    e.stopPropagation();
    const newStatus = e.target.value;
    
    if (newStatus !== task.status) {
      setIsLoading(true);
      try {
        await onUpdate(task.id, { status: newStatus });
      } catch (error) {
        console.error('Error updating status:', error);
      } finally {
        setIsLoading(false);
      }
    }
    setIsEditing(false);
  };

  const handleBlur = () => {
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
        <select
          ref={selectRef}
          value={task.status || 'To Do'}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          className="text-sm border border-indigo-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[120px]"
        >
          {statuses.map(status => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        {isLoading && (
          <div className="ml-2 w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        )}
      </div>
    );
  }

  return (
    <div 
      className="flex items-center space-x-1 cursor-pointer hover:bg-gray-100 rounded px-2 py-1 group"
      onClick={handleClick}
    >
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
        {task.status || 'To Do'}
      </span>
      <CheckCircle className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

export default InlineStatusSelect;
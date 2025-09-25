import React, { useState, useRef, useEffect } from 'react';
import { Flag } from 'lucide-react';

const InlinePrioritySelect = ({ task, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const selectRef = useRef(null);

  const priorities = ['Low', 'Medium', 'High', 'Critical'];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'text-red-600';
      case 'High': return 'text-orange-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-green-600';
      default: return 'text-gray-600';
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
    const newPriority = e.target.value;
    
    if (newPriority !== task.priority) {
      setIsLoading(true);
      try {
        await onUpdate(task.id, { priority: newPriority });
      } catch (error) {
        console.error('Error updating priority:', error);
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
          value={task.priority || 'Medium'}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          className="text-sm border border-indigo-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[100px]"
        >
          {priorities.map(priority => (
            <option key={priority} value={priority}>
              {priority}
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
      <span className={`text-sm font-medium ${getPriorityColor(task.priority)}`}>
        {task.priority || 'Medium'}
      </span>
      <Flag className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

export default InlinePrioritySelect;
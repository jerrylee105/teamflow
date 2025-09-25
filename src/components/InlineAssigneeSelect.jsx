import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const InlineAssigneeSelect = ({ task, users, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const selectRef = useRef(null);

  const currentAssignee = users.find(u => u.id === task.assigneeId || u.uid === task.assigneeId);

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
    const newAssigneeId = e.target.value;
    
    if (newAssigneeId !== task.assigneeId) {
      setIsLoading(true);
      try {
        await onUpdate(task.id, { assigneeId: newAssigneeId || null });
      } catch (error) {
        console.error('Error updating assignee:', error);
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
          value={task.assigneeId || ''}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          className="text-sm border border-indigo-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[120px]"
        >
          <option value="">Unassigned</option>
          {users.map(user => (
            <option key={user.id || user.uid} value={user.id || user.uid}>
              {user.displayName}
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
      className="flex items-center space-x-2 cursor-pointer hover:bg-gray-100 rounded px-2 py-1 group"
      onClick={handleClick}
    >
      {currentAssignee ? (
        <>
          <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
            <span className="text-xs font-medium text-indigo-600">
              {currentAssignee.displayName.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="text-sm text-gray-900">{currentAssignee.displayName}</span>
        </>
      ) : (
        <span className="text-sm text-gray-400">Unassigned</span>
      )}
      <ChevronDown className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

export default InlineAssigneeSelect;
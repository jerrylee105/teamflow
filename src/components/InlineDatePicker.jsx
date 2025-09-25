import React, { useState, useRef, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';

const InlineDatePicker = ({ task, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  const formatDeadline = (deadline) => {
    if (!deadline) return '-';
    try {
      const date = deadline.toDate ? deadline.toDate() : new Date(deadline);
      return format(date, 'MMM dd, yyyy');
    } catch (error) {
      return '-';
    }
  };

  const formatDateForInput = (deadline) => {
    if (!deadline) return '';
    try {
      const date = deadline.toDate ? deadline.toDate() : new Date(deadline);
      return format(date, 'yyyy-MM-dd');
    } catch (error) {
      return '';
    }
  };

  const isOverdue = task.deadline && new Date(task.deadline.toDate ? task.deadline.toDate() : task.deadline) < new Date();

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleClick = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleChange = async (e) => {
    e.stopPropagation();
    const newDate = e.target.value;
    
    setIsLoading(true);
    try {
      const deadline = newDate ? new Date(newDate) : null;
      await onUpdate(task.id, { deadline });
    } catch (error) {
      console.error('Error updating deadline:', error);
    } finally {
      setIsLoading(false);
    }
    setIsEditing(false);
  };

  const handleBlur = () => {
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsEditing(false);
    } else if (e.key === 'Enter') {
      handleChange(e);
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          type="date"
          value={formatDateForInput(task.deadline)}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          className="text-sm border border-indigo-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[120px]"
        />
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
      <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
        {formatDeadline(task.deadline)}
      </span>
      <Calendar className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

export default InlineDatePicker;
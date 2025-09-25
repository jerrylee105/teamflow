import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Clock, User } from 'lucide-react';
import { useCollection, useTasks } from '../hooks/useFirestore';
import { orderBy, where, Timestamp } from 'firebase/firestore';
import { MOCK_TASKS, MOCK_USERS, MOCK_STORIES } from '../data/mockData';
import { 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  format, 
  isSameDay, 
  addWeeks, 
  subWeeks 
} from 'date-fns';

const WorkloadView = () => {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [dayOffset, setDayOffset] = useState(0); // For horizontal scrolling through days
  
  // Calculate week boundaries
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }); // Monday
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 }); // Sunday
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  
  // Calculate visible days (max 4 days at a time)
  const maxVisibleDays = 4;
  const visibleDays = weekDays.slice(dayOffset, dayOffset + maxVisibleDays);

  // Fetch tasks and users from Firebase
  const { documents: allTasks, loading: tasksLoading } = useTasks();
  const { documents: users } = useCollection('users', [orderBy('displayName')]);
  
  // Use mock data as fallback if Firestore data is not available
  const allTasksData = allTasks && allTasks.length > 0 ? allTasks : MOCK_TASKS;
  const usersData = users && users.length > 0 ? users : Object.values(MOCK_USERS);
  
  // Filter tasks by deadline range (since RBAC hook doesn't support Firestore queries)
  const tasks = useMemo(() => {
    const filtered = allTasksData.filter(task => {
      if (!task.deadline) return false;
      
      // Handle different deadline formats (Firebase Timestamp, Date, string)
      let taskDate;
      if (task.deadline.toDate) {
        // Firebase Timestamp
        taskDate = task.deadline.toDate();
      } else if (task.deadline instanceof Date) {
        // Already a Date object
        taskDate = task.deadline;
      } else {
        // String or other format
        taskDate = new Date(task.deadline);
      }
      
      return taskDate >= weekStart && taskDate <= weekEnd;
    });
    
    console.log('WorkloadView - allTasksData:', allTasksData);
    console.log('WorkloadView - weekStart:', weekStart);
    console.log('WorkloadView - weekEnd:', weekEnd);
    console.log('WorkloadView - filtered tasks:', filtered);
    console.log('WorkloadView - using mock data:', !allTasks || allTasks.length === 0);
    
    return filtered;
  }, [allTasksData, weekStart, weekEnd]);

  // Group tasks by user and day
  const workloadData = useMemo(() => {
    const data = {};
    
    // Initialize data structure
    usersData.forEach(user => {
      data[user.id] = {
        user,
        days: {}
      };
      
      weekDays.forEach(day => {
        const dayKey = format(day, 'yyyy-MM-dd');
        data[user.id].days[dayKey] = {
          date: day,
          tasks: [],
          totalEstimate: 0
        };
      });
    });

    // Populate with tasks
    tasks.forEach(task => {
      if (!task.deadline || !task.assigneeId) return;
      
      // Handle different deadline formats (Firebase Timestamp, Date, string)
      let taskDate;
      if (task.deadline.toDate) {
        // Firebase Timestamp
        taskDate = task.deadline.toDate();
      } else if (task.deadline instanceof Date) {
        // Already a Date object
        taskDate = task.deadline;
      } else {
        // String or other format
        taskDate = new Date(task.deadline);
      }
      
      const dayKey = format(taskDate, 'yyyy-MM-dd');
      
      if (data[task.assigneeId] && data[task.assigneeId].days[dayKey]) {
        data[task.assigneeId].days[dayKey].tasks.push(task);
        data[task.assigneeId].days[dayKey].totalEstimate += task.estimate || 0;
      }
    });

    return data;
  }, [tasks, usersData, weekDays]);

  // Calculate daily totals
  const dailyTotals = useMemo(() => {
    const totals = {};
    
    weekDays.forEach(day => {
      const dayKey = format(day, 'yyyy-MM-dd');
      totals[dayKey] = {
        tasks: 0,
        estimate: 0
      };
      
      Object.values(workloadData).forEach(userData => {
        const dayData = userData.days[dayKey];
        if (dayData) {
          totals[dayKey].tasks += dayData.tasks.length;
          totals[dayKey].estimate += dayData.totalEstimate;
        }
      });
    });
    
    return totals;
  }, [workloadData, weekDays]);

  // Navigation functions
  const goToPreviousWeek = () => {
    setCurrentWeek(subWeeks(currentWeek, 1));
    setDayOffset(0); // Reset day offset when changing weeks
  };

  const goToNextWeek = () => {
    setCurrentWeek(addWeeks(currentWeek, 1));
    setDayOffset(0); // Reset day offset when changing weeks
  };

  const goToCurrentWeek = () => {
    setCurrentWeek(new Date());
    setDayOffset(0); // Reset day offset when going to current week
  };

  // Day navigation functions
  const goToPreviousDays = () => {
    setDayOffset(Math.max(0, dayOffset - 1));
  };

  const goToNextDays = () => {
    setDayOffset(Math.min(weekDays.length - maxVisibleDays, dayOffset + 1));
  };

  // Check if navigation is possible
  const canGoToPreviousDays = dayOffset > 0;
  const canGoToNextDays = dayOffset < weekDays.length - maxVisibleDays;

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'High':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (tasksLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Workload</h1>
          <p className="text-gray-600">Weekly overview of team tasks and capacity</p>
        </div>
        
        {/* Week Navigation */}
        <div className="flex items-center space-x-6">
          {/* Week Navigation */}
          <div className="flex items-center space-x-2">
            <button
              onClick={goToPreviousWeek}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Previous Week"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900">
                {format(weekStart, 'MMM dd')} - {format(weekEnd, 'MMM dd, yyyy')}
              </div>
              <button
                onClick={goToCurrentWeek}
                className="text-sm text-indigo-600 hover:text-indigo-700"
              >
                Go to current week
              </button>
            </div>
            
            <button
              onClick={goToNextWeek}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Next Week"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Day Navigation */}
          <div className="flex items-center space-x-2 border-l border-gray-300 pl-6">
            <span className="text-sm text-gray-600">Days:</span>
            <button
              onClick={goToPreviousDays}
              disabled={!canGoToPreviousDays}
              className={`p-1 rounded transition-colors ${
                canGoToPreviousDays 
                  ? 'text-gray-600 hover:bg-gray-100' 
                  : 'text-gray-300 cursor-not-allowed'
              }`}
              title="Previous Days"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            
            <div className="text-sm font-medium text-gray-700 min-w-[120px] text-center">
              {visibleDays.length > 0 && (
                <>
                  {format(visibleDays[0], 'EEE dd')} - {format(visibleDays[visibleDays.length - 1], 'EEE dd')}
                </>
              )}
            </div>
            
            <button
              onClick={goToNextDays}
              disabled={!canGoToNextDays}
              className={`p-1 rounded transition-colors ${
                canGoToNextDays 
                  ? 'text-gray-600 hover:bg-gray-100' 
                  : 'text-gray-300 cursor-not-allowed'
              }`}
              title="Next Days"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Workload Grid */}
      <div className="flex-1 overflow-hidden">
        {/* Header Row */}
        <div className="flex gap-4 mb-4">
          {/* Team Member Header */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-600" />
                <span className="font-semibold text-gray-900">Team Member</span>
              </div>
            </div>
          </div>
          
          {/* Days Header */}
          <div className="flex-1 flex gap-4">
            {visibleDays.map(day => (
              <div key={day.toISOString()} className="flex-1 bg-gray-50 p-4 rounded-lg min-w-[200px]">
                <div className="text-center">
                  <div className="font-semibold text-gray-900">
                    {format(day, 'EEE')}
                  </div>
                  <div className="text-sm text-gray-600">
                    {format(day, 'MMM dd')}
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {dailyTotals[format(day, 'yyyy-MM-dd')]?.tasks || 0} tasks
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User Rows */}
        <div className="space-y-4 overflow-y-auto">
          {usersData.map(user => {
            const userData = workloadData[user.id];
            if (!userData) return null;

            return (
              <div key={user.id} className="flex gap-4">
                {/* Team Member Info */}
                <div className="w-64 flex-shrink-0">
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 h-full">
                    <div className="flex items-center space-x-3">
                      <img
                        src={user.avatarUrl}
                        alt={user.displayName}
                        className="h-8 w-8 rounded-full"
                      />
                      <div>
                        <div className="font-medium text-gray-900">
                          {user.displayName}
                        </div>
                        <div className="text-sm text-gray-600">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Daily Tasks for visible days */}
                <div className="flex-1 flex gap-4">
                  {visibleDays.map(day => {
                    const dayKey = format(day, 'yyyy-MM-dd');
                    const dayData = userData.days[dayKey];
                    const isToday = isSameDay(day, new Date());

                    return (
                      <div 
                        key={dayKey} 
                        className={`flex-1 bg-white rounded-lg shadow-sm border min-w-[200px] ${
                          isToday ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200'
                        }`}
                      >
                        {/* Tasks Container with Fixed Height and Scroll */}
                        <div className="p-4">
                          <div className="h-32 overflow-y-auto">
                            {dayData.tasks.length > 0 ? (
                              <div className="space-y-2">
                                {dayData.tasks.map(task => (
                                  <div
                                    key={task.id}
                                    className={`p-2 rounded border text-xs ${getPriorityColor(task.priority)}`}
                                  >
                                    <div className="font-medium break-words" title={task.title}>
                                      {task.title}
                                    </div>
                                    {task.estimate > 0 && (
                                      <div className="flex items-center space-x-1 mt-1">
                                        <Clock className="h-3 w-3" />
                                        <span>{task.estimate}h</span>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex items-center justify-center h-full text-gray-400">
                                <span className="text-xs">No tasks</span>
                              </div>
                            )}
                          </div>
                          
                          {/* Daily Total - Always Visible */}
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <div className="flex items-center justify-center space-x-1 text-xs text-gray-600">
                              <Clock className="h-3 w-3" />
                              <span className="font-medium">
                                {dayData.totalEstimate > 0 ? `${dayData.totalEstimate}h total` : '0h total'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Daily Totals Row */}
        <div className="flex gap-4 mt-6 pt-4 border-t border-gray-200">
          {/* Daily Totals Header */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-indigo-600" />
                <span className="font-semibold text-indigo-900">Daily Totals</span>
              </div>
            </div>
          </div>
          
          {/* Daily Totals Data */}
          <div className="flex-1 flex gap-4">
            {visibleDays.map(day => {
              const dayKey = format(day, 'yyyy-MM-dd');
              const dayTotal = dailyTotals[dayKey];
              
              return (
                <div key={dayKey} className="flex-1 bg-indigo-50 p-4 rounded-lg min-w-[200px]">
                  <div className="text-center">
                    <div className="text-lg font-bold text-indigo-900">
                      {dayTotal.estimate}h
                    </div>
                    <div className="text-sm text-indigo-600">
                      {dayTotal.tasks} tasks
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkloadView;
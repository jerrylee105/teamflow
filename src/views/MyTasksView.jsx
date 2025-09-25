import React, { useState } from 'react';
import { Filter, Plus, Search } from 'lucide-react';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import ListView from './ListView';

import { useTasks, useFirestore } from '../hooks/useFirestore';
import { useCollection } from '../hooks/useFirestore';
import { useAuth } from '../contexts/AuthContext';
import { orderBy } from 'firebase/firestore';
import { MOCK_TASKS, MOCK_USERS, MOCK_STORIES } from '../data/mockData';

const MyTasksView = () => {
  const { currentUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Fetch all users, tasks, and stories from Firebase
  const { documents: users } = useCollection('users', [orderBy('displayName')]);
  const { documents: allTasks, loading: tasksLoading } = useTasks(); // Fetch all tasks
  const { documents: stories } = useCollection('stories', [orderBy('createdAt', 'desc')]);
  const { updateDocument } = useFirestore('tasks');
  
  // Use mock data as fallback if Firestore data is not available
  const usersData = users && users.length > 0 ? users : Object.values(MOCK_USERS);
  const allTasksData = allTasks && allTasks.length > 0 ? allTasks : MOCK_TASKS;
  const storiesData = stories && stories.length > 0 ? stories : MOCK_STORIES;
  
  // Filter tasks for current user on client side
  const tasks = allTasksData.filter(task => task.assigneeId === currentUser?.uid);
  
  console.log('MyTasksView - currentUser:', currentUser);
  console.log('MyTasksView - allTasksData:', allTasksData);
  console.log('MyTasksView - filtered tasks:', tasks);
  console.log('MyTasksView - using mock data:', !allTasks || allTasks.length === 0);



  // No need for filtering here as ListView handles its own filtering

  // Handle task card click
  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Handle create task
  const handleCreateTask = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  // Handle modal close
  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
  };

  // Handle task update from inline editing
  const handleTaskUpdate = async (taskId, updates) => {
    try {
      await updateDocument(taskId, updates);
      console.log('Task updated successfully:', updates);
    } catch (error) {
      console.error('Error updating task:', error);
      throw error; // Re-throw to let the inline component handle the error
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
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
          <p className="text-gray-600">Tasks assigned to you</p>
        </div>
        <button
          onClick={handleCreateTask}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Create Task</span>
        </button>
      </div>



      {/* List View */}
      <div className="flex-1 overflow-hidden">
        <ListView
          tasks={tasks}
          users={usersData}
          stories={storiesData}
          onTaskClick={handleTaskClick}
          onTaskUpdate={handleTaskUpdate}
          showAssigneeFilter={false}
        />
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        task={selectedTask}
        users={usersData}
        stories={storiesData}
        autoAssignToCurrentUser={true}
      />
    </div>
  );
};

export default MyTasksView;
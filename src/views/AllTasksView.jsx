import React, { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Plus, Grid3X3, List, Settings, ChevronDown, Menu } from 'lucide-react';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import StoryModal from '../components/StoryModal';
import ListView from './ListView';
import { useCollection, useFirestore, useTasks } from '../hooks/useFirestore';
import { useAuth } from '../contexts/AuthContext';
import { orderBy } from 'firebase/firestore';

const AllTasksView = ({ onToggleSidebar }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  const [currentView, setCurrentView] = useState('list'); // 'kanban' or 'list'
  const [selectedStoryFilter, setSelectedStoryFilter] = useState('all'); // 'all' or story ID
  const [isStoryDropdownOpen, setIsStoryDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { currentUser } = useAuth();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsStoryDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Fetch tasks, users, and stories from Firebase
  const { documents: tasks, loading: tasksLoading } = useTasks();
  const { documents: users } = useCollection('users', [orderBy('displayName')]);
  const { documents: stories } = useCollection('stories', [orderBy('createdAt', 'desc')]);
  const { updateDocument } = useFirestore('tasks');



  // Define columns
  const columns = [
    { id: 'To Do', title: 'To Do', color: 'bg-gray-100' },
    { id: 'In Progress', title: 'In Progress', color: 'bg-blue-100' },
    { id: 'In Review', title: 'In Review', color: 'bg-yellow-100' },
    { id: 'Done', title: 'Done', color: 'bg-green-100' }
  ];

  // Filter tasks based on selected story
  const filteredTasks = selectedStoryFilter === 'all' 
    ? tasks 
    : tasks.filter(task => task.storyId === selectedStoryFilter);

  // Group filtered tasks by status
  const tasksByStatus = filteredTasks.reduce((acc, task) => {
    const status = task.status || 'To Do';
    if (!acc[status]) {
      acc[status] = [];
    }
    acc[status].push(task);
    return acc;
  }, {});

  // Handle drag start
  const handleDragStart = (start) => {
    console.log('Drag started:', start);
  };

  // Handle drag end
  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    console.log('Drag end result:', result);
    console.log('Available tasks:', tasks.map(t => ({ id: t.id, title: t.title })));

    // If dropped outside a droppable area
    if (!destination) {
      console.log('No destination, drag cancelled');
      return;
    }

    // If dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      console.log('Dropped in same position');
      return;
    }

    // Find the task being moved
    const task = tasks.find(t => String(t.id) === String(draggableId));
    if (!task) {
      console.error('Task not found:', draggableId, 'Available task IDs:', tasks.map(t => t.id));
      return;
    }

    console.log('Moving task:', task.title, 'from', source.droppableId, 'to', destination.droppableId);

    // Update task status
    try {
      await updateDocument(task.id, {
        status: destination.droppableId
      });
      console.log('Task status updated successfully');
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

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

  // Handle story modal
  const handleCreateStory = () => {
    setSelectedStory(null);
    setIsStoryModalOpen(true);
  };

  const handleStoryClick = (story) => {
    setSelectedStory(story);
    setIsStoryModalOpen(true);
  };

  const handleStoryModalClose = () => {
    setIsStoryModalOpen(false);
    setSelectedStory(null);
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
    <div className="h-full flex flex-col p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          {/* Mobile menu button */}
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
          
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">All Tasks</h1>
            <p className="text-sm sm:text-base text-gray-600 hidden sm:block">
              {currentView === 'kanban' 
                ? 'Manage your team\'s tasks with the Kanban board' 
                : 'View and manage tasks in a detailed list format'
              }
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1 w-full sm:w-auto">
            <button
              onClick={() => setCurrentView('kanban')}
              className={`flex items-center justify-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors flex-1 sm:flex-none ${
                currentView === 'kanban'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
              <span className="hidden sm:inline">Kanban</span>
            </button>
            <button
              onClick={() => setCurrentView('list')}
              className={`flex items-center justify-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors flex-1 sm:flex-none ${
                currentView === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>

          {/* Story Filter (only show in Kanban view) */}
          {currentView === 'kanban' && (
            <div className="relative w-full sm:w-auto" ref={dropdownRef}>
              <button
                onClick={() => setIsStoryDropdownOpen(!isStoryDropdownOpen)}
                className="flex items-center justify-between w-full sm:w-auto space-x-2 bg-white border border-gray-300 text-gray-700 px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                <span className="truncate">
                  {selectedStoryFilter === 'all' 
                    ? 'All Stories' 
                    : stories?.find(s => s.id === selectedStoryFilter)?.title || 'All Stories'
                  }
                </span>
                <ChevronDown className="h-4 w-4 flex-shrink-0" />
              </button>
              
              {isStoryDropdownOpen && (
                <div className="absolute left-0 sm:right-0 mt-2 w-full sm:w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setSelectedStoryFilter('all');
                        setIsStoryDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                        selectedStoryFilter === 'all' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                      }`}
                    >
                      All Stories
                    </button>
                    {stories?.map((story) => (
                      <button
                        key={story.id}
                        onClick={() => {
                          setSelectedStoryFilter(story.id);
                          setIsStoryDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                          selectedStoryFilter === story.id ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                        }`}
                      >
                        {story.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
            {/* Create Story Button - Admin Only */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={handleCreateStory}
                className="inline-flex items-center justify-center space-x-2 bg-green-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm flex-1 sm:flex-none"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create Story</span>
                <span className="sm:hidden">Story</span>
              </button>
            )}
            
            <button
              onClick={handleCreateTask}
              className="inline-flex items-center justify-center space-x-2 bg-indigo-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm flex-1 sm:flex-none"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Create Task</span>
              <span className="sm:hidden">Task</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'kanban' ? (
          /* Kanban Board */
          <div className="h-full overflow-auto">
            <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 p-4 min-h-full">
                {columns.map((column) => (
                  <div key={column.id} className="min-w-0 flex flex-col">
                    {/* Column Header */}
                    <div className={`${column.color} rounded-lg p-4 mb-4`}>
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">{column.title}</h3>
                        <span className="bg-white text-gray-600 text-sm px-2 py-1 rounded-full">
                          {tasksByStatus[column.id]?.length || 0}
                        </span>
                      </div>
                    </div>

                    {/* Column Content */}
                    <Droppable droppableId={column.id}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`flex-1 min-h-[300px] space-y-3 p-2 rounded-lg transition-colors ${
                            snapshot.isDraggingOver ? 'bg-indigo-50 border-2 border-indigo-200' : 'bg-gray-50'
                          }`}
                        >
                          {tasksByStatus[column.id]?.map((task, index) => (
                            <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  style={{
                                    ...provided.draggableProps.style,
                                    transform: snapshot.isDragging 
                                      ? provided.draggableProps.style?.transform 
                                      : 'none'
                                  }}
                                >
                                  <TaskCard
                                    task={task}
                                    onClick={() => handleTaskClick(task)}
                                    isDragging={snapshot.isDragging}
                                    users={users}
                                  />
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                          
                          {/* Empty state */}
                          {(!tasksByStatus[column.id] || tasksByStatus[column.id].length === 0) && (
                            <div className="text-center py-8 text-gray-400">
                              <p className="text-sm">No tasks in {column.title.toLowerCase()}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </Droppable>
                  </div>
                ))}
              </div>
            </DragDropContext>
          </div>
        ) : (
          /* List View */
          <ListView
            tasks={tasks || []}
            stories={stories || []}
            users={users || []}
            onTaskClick={handleTaskClick}
            onStoryClick={handleStoryClick}
            onTaskUpdate={handleTaskUpdate}
          />
        )}
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        task={selectedTask}
        users={users}
        stories={stories}
      />

      {/* Story Modal */}
      <StoryModal
        isOpen={isStoryModalOpen}
        onClose={handleStoryModalClose}
        story={selectedStory}
      />
    </div>
  );
};

export default AllTasksView;
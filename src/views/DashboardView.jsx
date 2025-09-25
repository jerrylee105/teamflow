import React, { useState, useMemo } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { TrendingUp, Users, CheckSquare, Clock } from 'lucide-react';
import { useTasks, useCollection } from '../hooks/useFirestore';
import { orderBy } from 'firebase/firestore';

const DashboardView = () => {
  const [selectedUserId, setSelectedUserId] = useState('all');
  
  // Fetch tasks and users from Firebase
  const { documents: tasks, loading: tasksLoading } = useTasks();
  const { documents: users } = useCollection('users', [orderBy('displayName')]);

  // Filter tasks based on selected user
  const filteredTasks = useMemo(() => {
    if (selectedUserId === 'all') {
      return tasks;
    }
    return tasks.filter(task => task.assigneeId === selectedUserId);
  }, [tasks, selectedUserId]);

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    const totalTasks = filteredTasks.length;
    const completedTasks = filteredTasks.filter(task => task.status === 'Done').length;
    const inProgressTasks = filteredTasks.filter(task => task.status === 'In Progress').length;
    const totalEstimate = filteredTasks.reduce((sum, task) => sum + (task.estimate || 0), 0);
    const totalTimeSpent = filteredTasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0);

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      totalEstimate,
      totalTimeSpent,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
    };
  }, [filteredTasks]);

  // Prepare data for status distribution pie chart
  const statusData = useMemo(() => {
    const statusCounts = filteredTasks.reduce((acc, task) => {
      const status = task.status || 'To Do';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status,
      value: count,
      percentage: filteredTasks.length > 0 ? Math.round((count / filteredTasks.length) * 100) : 0
    }));
  }, [filteredTasks]);

  // Prepare data for tasks per user bar chart
  const userTaskData = useMemo(() => {
    if (selectedUserId !== 'all') {
      // Show status breakdown for selected user
      return statusData.map(item => ({
        name: item.name,
        tasks: item.value,
        completed: item.name === 'Done' ? item.value : 0,
        inProgress: item.name === 'In Progress' ? item.value : 0
      }));
    }

    // Show tasks per user
    const userCounts = tasks.reduce((acc, task) => {
      const userId = task.assigneeId;
      if (!userId) return acc;
      
      if (!acc[userId]) {
        acc[userId] = { total: 0, completed: 0, inProgress: 0 };
      }
      
      acc[userId].total += 1;
      if (task.status === 'Done') acc[userId].completed += 1;
      if (task.status === 'In Progress') acc[userId].inProgress += 1;
      
      return acc;
    }, {});

    return users.map(user => {
      const userStats = userCounts[user.id] || { total: 0, completed: 0, inProgress: 0 };
      return {
        name: user.displayName,
        tasks: userStats.total,
        completed: userStats.completed,
        inProgress: userStats.inProgress
      };
    }).filter(item => item.tasks > 0);
  }, [tasks, users, selectedUserId, statusData]);

  // Priority distribution data
  const priorityData = useMemo(() => {
    const priorityCounts = filteredTasks.reduce((acc, task) => {
      const priority = task.priority || 'Medium';
      acc[priority] = (acc[priority] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(priorityCounts).map(([priority, count]) => ({
      name: priority,
      value: count
    }));
  }, [filteredTasks]);

  // Colors for charts
  const statusColors = {
    'To Do': '#6b7280',
    'In Progress': '#3b82f6',
    'In Review': '#f59e0b',
    'Done': '#10b981'
  };

  const priorityColors = {
    'Low': '#10b981',
    'Medium': '#f59e0b',
    'High': '#f97316',
    'Urgent': '#ef4444'
  };

  if (tasksLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard & Reports</h1>
          <p className="text-gray-600">Analytics and insights for your team's performance</p>
        </div>
        
        {/* User Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">View:</label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="all">All Team Members</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.displayName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Tasks</p>
              <p className="text-3xl font-bold text-gray-900">{overallStats.totalTasks}</p>
            </div>
            <div className="bg-indigo-100 p-3 rounded-lg">
              <CheckSquare className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-3xl font-bold text-green-600">{overallStats.completedTasks}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completion Rate</p>
              <p className="text-3xl font-bold text-blue-600">{overallStats.completionRate}%</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Hours Tracked</p>
              <p className="text-3xl font-bold text-purple-600">{overallStats.totalTimeSpent}h</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Clock className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        {/* Task Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Task Status Distribution
          </h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={statusColors[entry.name] || '#6b7280'} 
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Tasks per User / Status Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {selectedUserId === 'all' ? 'Tasks per Team Member' : 'Task Status Breakdown'}
          </h3>
          {userTaskData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userTaskData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="tasks" fill="#6366f1" name="Total Tasks" />
                <Bar dataKey="completed" fill="#10b981" name="Completed" />
                <Bar dataKey="inProgress" fill="#3b82f6" name="In Progress" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Priority Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Priority Distribution
          </h3>
          {priorityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" name="Tasks">
                  {priorityData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={priorityColors[entry.name] || '#6b7280'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Time Tracking Summary */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Time Tracking Summary
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total Estimated Hours</span>
              <span className="text-xl font-bold text-gray-900">{overallStats.totalEstimate}h</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total Hours Spent</span>
              <span className="text-xl font-bold text-blue-600">{overallStats.totalTimeSpent}h</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Efficiency Rate</span>
              <span className={`text-xl font-bold ${
                overallStats.totalEstimate > 0 && overallStats.totalTimeSpent <= overallStats.totalEstimate 
                  ? 'text-green-600' 
                  : 'text-orange-600'
              }`}>
                {overallStats.totalEstimate > 0 
                  ? Math.round((overallStats.totalTimeSpent / overallStats.totalEstimate) * 100)
                  : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
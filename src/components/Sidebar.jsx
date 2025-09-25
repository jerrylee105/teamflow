import React, { useEffect, useState, useRef } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  User, 
  BarChart3, 
  Calendar,
  LogOut,
  Users,
  ChevronsLeft,
  ChevronsRight,
  Settings
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ activeView, setActiveView, isCollapsed, setIsCollapsed }) => {
  const { currentUser, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Auto-collapse on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) { // md breakpoint
        setIsCollapsed(true);
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setIsCollapsed]);

  // Handle clicking outside user menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const baseMenuItems = [
    {
      id: 'all-tasks',
      label: 'All Tasks',
      icon: LayoutDashboard,
      description: 'Quản lý công việc nhóm'
    },
    {
      id: 'my-tasks',
      label: 'My Tasks',
      icon: CheckSquare,
      description: 'Công việc cá nhân'
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Báo cáo & Phân tích'
    },
    {
      id: 'workload',
      label: 'Team Workload',
      icon: Calendar,
      description: 'Tổng quan công việc tuần'
    }
  ];

  // Add admin-only menu items
  const menuItems = currentUser?.role === 'admin' 
    ? [
        ...baseMenuItems,
        {
          id: 'user-management',
          label: 'User Management',
          icon: Settings,
          description: 'Quản lý users'
        }
      ]
    : baseMenuItems;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <div className={`bg-slate-900 text-white min-h-screen flex flex-col transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Header */}
      <div className={`border-b border-slate-700 ${isCollapsed ? 'p-3' : 'p-6'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Users className="h-6 w-6" />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="text-xl font-bold">TeamFlow</h1>
                <p className="text-slate-400 text-sm">Task Management</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center rounded-lg transition-colors duration-200 relative group ${
                    isCollapsed ? 'justify-center px-3 py-3' : 'space-x-3 px-4 py-3'
                  } ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                  title={isCollapsed ? item.label : ''}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <div className="text-left">
                      <div className="font-medium">{item.label}</div>
                      <div className="text-xs opacity-75">{item.description}</div>
                    </div>
                  )}
                  
                  {/* Tooltip for collapsed state */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                      {item.label}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse Button */}
      <div className="px-4 pb-2">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors duration-200 hover:bg-slate-800 text-slate-400 hover:text-white group ${
            isCollapsed ? 'relative' : ''
          }`}
          title={isCollapsed ? (isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar') : ''}
        >
          {isCollapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronsLeft className="h-4 w-4 mr-2" />
              <span className="text-sm">Collapse</span>
            </>
          )}
          
          {/* Tooltip for collapsed state */}
          {isCollapsed && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
              Expand Sidebar
            </div>
          )}
        </button>
      </div>

      {/* User Profile & Logout */}
      <div className="p-4 border-t border-slate-700">
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`w-full flex items-center mb-4 rounded-lg transition-colors duration-200 hover:bg-slate-800 ${isCollapsed ? 'justify-center p-2' : 'space-x-3 p-2'}`}
          >
            <div className="relative group">
              <img
                src={currentUser?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.displayName || 'User')}&background=6366f1&color=fff`}
                alt={currentUser?.displayName}
                className="h-10 w-10 rounded-full"
              />
              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 bottom-0">
                  {currentUser?.displayName || 'User'}
                </div>
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-medium text-white truncate">
                  {currentUser?.displayName || 'User'}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {currentUser?.email}
                </p>
              </div>
            )}
          </button>

          {/* Context Menu */}
          {showUserMenu && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-slate-800 border border-slate-700 rounded-lg shadow-lg py-1 z-50">
              <button
                onClick={() => {
                  setActiveView('profile-settings');
                  setShowUserMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors duration-200"
              >
                Profile Settings
              </button>
              <hr className="border-slate-700 my-1" />
              <button
                onClick={() => {
                  handleLogout();
                  setShowUserMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors duration-200"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
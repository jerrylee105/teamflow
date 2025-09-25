import React, { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './components/Login';
import DashboardView from './views/DashboardView';
import AllTasksView from './views/AllTasksView';
import MyTasksView from './views/MyTasksView';
import WorkloadView from './views/WorkloadView';
import ProfileSettingsView from './views/ProfileSettingsView';
import UserManagementTool from './components/UserManagementTool';
import AdminSetup from './components/AdminSetup';
import { useAuth } from './contexts/AuthContext';

function AppContent() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { currentUser, loading } = useAuth();

  // Check if accessing admin setup route
  const isAdminSetupRoute = window.location.pathname === '/admin-setup' || window.location.hash === '#admin-setup';
  
  // Show AdminSetup if accessing admin setup route (no auth required)
  if (isAdminSetupRoute) {
    return <AdminSetup />;
  }

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login if user is not authenticated
  if (!currentUser) {
    return <Login />;
  }

  // Render the main application
  const renderActiveView = () => {
    const commonProps = {
      onToggleSidebar: () => setIsSidebarCollapsed(!isSidebarCollapsed)
    };

    switch (activeView) {
      case 'all-tasks':
        return <AllTasksView {...commonProps} />;
      case 'my-tasks':
        return <MyTasksView {...commonProps} />;
      case 'dashboard':
        return <DashboardView {...commonProps} />;
      case 'workload':
        return <WorkloadView {...commonProps} />;
      case 'profile-settings':
        return <ProfileSettingsView {...commonProps} />;
      case 'user-management':
          return <UserManagementTool />;
      default:
        return <AllTasksView {...commonProps} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 relative">
      {/* Mobile overlay */}
      {!isSidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarCollapsed(true)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`${
        isSidebarCollapsed 
          ? 'fixed md:relative z-50 md:z-auto -translate-x-full md:translate-x-0' 
          : 'fixed md:relative z-50 md:z-auto translate-x-0'
      } transition-transform duration-300`}>
        <Sidebar 
          activeView={activeView} 
          setActiveView={setActiveView}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />
      </div>
      
      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {renderActiveView()}
      </main>
    </div>
  );
};

// Root App component
const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
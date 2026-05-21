/**
 * STRUCTURAL CORE APPLICATION ROUTER (App.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Performs role checks, wraps states inside the global AuthProvider,
 * and handles responsive structural layouts with collapsing sidebars.
 * 
 * Routes views dynamically using simple state-based views rather than complex path
 * parameters, avoiding any potential broken routing links during exams!
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Admin views
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentManagement from './pages/admin/StudentManagement';
import TeacherManagement from './pages/admin/TeacherManagement';
import SubjectManagement from './pages/admin/SubjectManagement';
import EnrollmentMonitor from './pages/admin/EnrollmentMonitor';

// Student views
import StudentDashboard from './pages/student/StudentDashboard';
import BrowseSubjects from './pages/student/BrowseSubjects';
import MyCourses from './pages/student/MyCourses';
import StudentProfile from './pages/student/StudentProfile';

// Teacher views
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import ManageSubjects from './pages/teacher/ManageSubjects';
import StudentDetails from './pages/teacher/StudentDetails';
import TeacherProfile from './pages/teacher/TeacherProfile';

function AppContent() {
  const { isAuthenticated, role } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Reset the default view to 'dashboard' on logout or login role transitions
  useEffect(() => {
    setActiveView('dashboard');
  }, [isAuthenticated, role]);

  // If user is not logged in, show the gorgeous unified Login screen
  if (!isAuthenticated) {
    return <Login />;
  }

  // Renders the specific sub-page matching the active view and user role
  const renderMainView = () => {
    if (role === 'admin') {
      switch (activeView) {
        case 'dashboard':
          return <AdminDashboard />;
        case 'students':
          return <StudentManagement />;
        case 'teachers':
          return <TeacherManagement />;
        case 'subjects':
          return <SubjectManagement />;
        case 'enrollments':
          return <EnrollmentMonitor />;
        default:
          return <AdminDashboard />;
      }
    } else if (role === 'student') {
      switch (activeView) {
        case 'dashboard':
          return <StudentDashboard setActiveView={setActiveView} />;
        case 'browse':
          return <BrowseSubjects />;
        case 'my-courses':
          return <MyCourses />;
        case 'profile':
          return <StudentProfile />;
        default:
          return <StudentDashboard setActiveView={setActiveView} />;
      }
    } else if (role === 'teacher') {
      switch (activeView) {
        case 'dashboard':
          return <TeacherDashboard setActiveView={setActiveView} />;
        case 'subjects':
          return <ManageSubjects />;
        case 'students':
          return <StudentDetails />;
        case 'profile':
          return <TeacherProfile />;
        default:
          return <TeacherDashboard setActiveView={setActiveView} />;
      }
    }
    return <div className="p-8 text-center text-rose-500">Access Denied / Invalid Role</div>;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 flex">
      {/* Sidebar Navigation (Fixed position on left) */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Structural Right panel wrapper */}
      <div 
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          isSidebarCollapsed ? 'pl-20' : 'pl-64'
        }`}
      >
        {/* Navbar Header (Fixed at top) */}
        <Navbar isSidebarCollapsed={isSidebarCollapsed} />

        {/* Scrollable Contents viewport */}
        <main className="flex-1 pt-24 px-6 pb-8 overflow-y-auto max-w-7xl w-full mx-auto animate-fade-in">
          {renderMainView()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

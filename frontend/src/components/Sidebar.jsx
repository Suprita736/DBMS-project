/**
 * RESPONSIVE SIDEBAR NAVIGATION (components/Sidebar.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Features premium styling with frosted glass, linear border gradients, 
 * role-based nav indicators, active hover highlights, and standard collapsible toggles.
 * 
 * Exposes links dynamically dependent on 'admin' | 'teacher' | 'student' roles.
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  BookOpen, 
  FileSearch, 
  FolderHeart, 
  UserCircle, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ activeView, setActiveView, isCollapsed, setIsCollapsed }) {
  const { role, user, logout } = useAuth();

  // Helper to retrieve navigation links matching the user's role
  const getNavLinks = () => {
    if (role === 'admin') {
      return [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'students', name: 'Manage Students', icon: Users },
        { id: 'teachers', name: 'Manage Teachers', icon: UserSquare2 },
        { id: 'subjects', name: 'Manage Subjects', icon: BookOpen },
        { id: 'enrollments', name: 'Enrollment Roster', icon: FileSearch },
      ];
    } else if (role === 'teacher') {
      return [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'subjects', name: 'Manage Subjects', icon: BookOpen },
        { id: 'students', name: 'Student Details', icon: Users },
        { id: 'profile', name: 'My Profile', icon: UserCircle },
      ];
    } else if (role === 'student') {
      return [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'browse', name: 'Browse Subjects', icon: BookOpen },
        { id: 'my-courses', name: 'My Courses', icon: FolderHeart },
        { id: 'profile', name: 'Edit Profile', icon: UserCircle },
      ];
    }
    return [];
  };

  const navLinks = getNavLinks();

  return (
    <aside
      className={`glass-panel border-y-0 border-l-0 border-r dark:border-r-slate-800/80 h-screen fixed left-0 top-0 z-40 transition-all duration-300 ease-in-out flex flex-col justify-between ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header Logo Area */}
      <div>
        <div className="p-5 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 dark:shadow-none shrink-0">
              <GraduationCap className="w-6 h-6 animate-pulse" />
            </div>
            {!isCollapsed && (
              <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent tracking-tight whitespace-nowrap">
                EduPortal
              </span>
            )}
          </div>
          
          {/* Desktop Sidebar Collapse button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {navLinks.map((link) => {
            const LinkIcon = link.icon;
            const isActive = activeView === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setActiveView(link.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm border-l-4 border-indigo-600 dark:border-indigo-400'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                title={link.name}
              >
                <LinkIcon className={`w-5 h-5 shrink-0 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                {!isCollapsed && <span className="text-sm tracking-wide text-left">{link.name}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout Area */}
      <div className="p-3 border-t border-slate-200/50 dark:border-slate-800/50">
        {!isCollapsed && user && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-slate-100/50 dark:bg-slate-800/30 border border-slate-200/30 dark:border-slate-700/20">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase">LOGGED IN AS</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate">{user.name}</p>
            <p className="text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full inline-block mt-1 uppercase border border-indigo-100 dark:border-indigo-900/30">
              {role}
            </p>
          </div>
        )}
        
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200 cursor-pointer"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5 shrink-0 text-rose-500" />
          {!isCollapsed && <span className="text-sm tracking-wide text-left">Logout</span>}
        </button>
      </div>
    </aside>
  );
}

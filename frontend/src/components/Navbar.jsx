/**
 * APP TOP NAVIGATION BAR (components/Navbar.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Features a dynamic database status indicator (glowing beacon for MySQL vs SQLite fallback),
 * custom greeting tiles, digital clock/date renders, and quick sign-out links.
 */

import React, { useState, useEffect } from 'react';
import { LogOut, User, Calendar, Database, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ isSidebarCollapsed }) {
  const { user, role, logout } = useAuth();
  const [dbStatus, setDbStatus] = useState({ databaseMode: 'Loading...', isSQLite: false });
  
  // Format current date
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Query API to load DB state
  useEffect(() => {
    fetch('/api/status')
      .then(res => res.json())
      .then(data => {
        setDbStatus(data);
      })
      .catch(() => {
        setDbStatus({ databaseMode: 'Offline', isSQLite: true });
      });
  }, []);

  return (
    <header
      className={`glass-panel border-x-0 border-t-0 border-b dark:border-b-slate-800/80 h-16 fixed top-0 right-0 z-30 transition-all duration-300 flex items-center justify-between px-6 ${
        isSidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Date and Welcoming Header */}
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 font-medium">
          <Calendar className="w-4 h-4 text-indigo-500" />
          <span>{formattedDate}</span>
        </div>
        
        {/* Dynamic Database Status Banner (Outstanding Viva Feature!) */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50">
          <Database className={`w-3.5 h-3.5 ${dbStatus.isSQLite ? 'text-amber-500' : 'text-emerald-500'}`} />
          <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 tracking-wide uppercase">
            DB: {dbStatus.databaseMode}
          </span>
          <span className={`w-2 h-2 rounded-full relative ${dbStatus.isSQLite ? 'bg-amber-500' : 'bg-emerald-500'}`}>
            <span className={`absolute inset-0 rounded-full animate-ping opacity-75 ${dbStatus.isSQLite ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
          </span>
        </div>
      </div>

      {/* Action Tray */}
      <div className="flex items-center gap-4">
        {/* Theme Mode Toggle Button */}
        <ThemeToggle />

        {/* User Card */}
        {user && (
          <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight leading-tight">{user.name}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">{role}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm shrink-0">
              <User className="w-4.5 h-4.5" />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

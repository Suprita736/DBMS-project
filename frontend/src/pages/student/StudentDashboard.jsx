/**
 * STUDENT SUMMARY PANEL (pages/student/StudentDashboard.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Features a glowing greeting card, personalized USN/department metric blocks,
 * and quick-navigation tiles directing students to course registrations.
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  User, 
  GraduationCap, 
  Activity, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard({ setActiveView }) {
  const { user } = useAuth();
  const [coursesCount, setCoursesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Load student's enrolled courses to show counts
  useEffect(() => {
    if (user && user.id) {
      fetch(`/api/student/my-courses/${user.id}`)
        .then(res => res.json())
        .then(data => {
          setCoursesCount(data.length);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      
      {/* Dynamic Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-6 md:p-8 text-white shadow-xl shadow-indigo-500/10 hover:shadow-2xl hover:shadow-indigo-500/20 transition-all duration-300">
        {/* visual glowing backdrop */}
        <div className="absolute top-[-30%] right-[-10%] w-[35vw] h-[35vw] rounded-full bg-white/10 blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 max-w-lg space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
            🎉 Student Portal Active
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Welcome back, {user.name}!
          </h2>
          <p className="text-slate-100 text-sm leading-relaxed font-medium">
            Manage your course registrations, drop subjects, and keep your educational profile up-to-date. Have a productive study semester!
          </p>
        </div>
      </div>

      {/* Roster of metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* USN metric */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">University USN</p>
          <h4 className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-2 font-mono uppercase">{user.usn}</h4>
          <span className="text-[10px] font-bold text-indigo-500 mt-1 block uppercase">verified seat identity</span>
        </div>

        {/* Semester metric */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Current Term</p>
          <h4 className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-2">{user.semester}th Semester</h4>
          <span className="text-[10px] font-bold text-indigo-500 mt-1 block uppercase">academic year</span>
        </div>

        {/* Department metric */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Department</p>
          <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-200 mt-2 truncate" title={user.department}>{user.department}</h4>
          <span className="text-[10px] font-bold text-indigo-500 mt-1 block uppercase">major engineering scope</span>
        </div>

        {/* Active courses count metric */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Enrolled Courses</p>
          <h4 className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-2">
            {loading ? '...' : `${coursesCount} Subjects`}
          </h4>
          <span className="text-[10px] font-bold text-indigo-500 mt-1 block uppercase">registered study credit</span>
        </div>

      </div>

      {/* Fast Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Browse catalog quick route */}
        <button
          onClick={() => setActiveView('browse')}
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-500 dark:hover:border-indigo-500 shadow-md group hover:shadow-lg transition-all duration-300 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            Register for New Subjects
            <ArrowRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1.5 transition-transform" />
          </h4>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 leading-relaxed font-medium">
            Browse our full course curriculum catalogs, check class specializations and course lecturers, and enroll in single-clicks.
          </p>
        </button>

        {/* View Profile quick route */}
        <button
          onClick={() => setActiveView('profile')}
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-purple-500 dark:hover:border-purple-500 shadow-md group hover:shadow-lg transition-all duration-300 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <User className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            Manage Credentials
            <ArrowRight className="w-4 h-4 text-purple-500 group-hover:translate-x-1.5 transition-transform" />
          </h4>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 leading-relaxed font-medium">
            Access settings dashboard to modify your profile name, change secure credentials and passwords, and review credentials.
          </p>
        </button>

      </div>

    </div>
  );
}

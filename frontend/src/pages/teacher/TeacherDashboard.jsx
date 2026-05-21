/**
 * TEACHER OVERVIEW PANEL (pages/teacher/TeacherDashboard.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Features elegant tiles showcasing courses taught, active student rosters,
 * specialty tags, and an active teaching table overview.
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Users, 
  Award, 
  RefreshCw,
  ArrowRight,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function TeacherDashboard({ setActiveView }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({ coursesCount: 0, studentsCount: 0 });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Fetch teacher courses
      const courseRes = await fetch(`/api/teacher/subjects/${user.id}`);
      const courseData = await courseRes.json();
      setCourses(courseData);

      // 2. Fetch monitoring (roster counts)
      const monitorRes = await fetch(`/api/teacher/students-monitoring/${user.id}`);
      const monitorData = await monitorRes.json();

      setStats({
        coursesCount: courseData.length,
        studentsCount: monitorData.myStudents.length
      });
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      
      {/* Dynamic Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-400 via-teal-600 to-indigo-600 p-6 md:p-8 text-white shadow-xl shadow-teal-500/10 hover:shadow-2xl hover:shadow-teal-500/20 transition-all duration-300">
        {/* visual glowing backdrop */}
        <div className="absolute top-[-30%] right-[-10%] w-[35vw] h-[35vw] rounded-full bg-white/10 blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 max-w-lg space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
            📚 Faculty Portal Active
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Welcome, {user.name}!
          </h2>
          <p className="text-slate-100 text-sm leading-relaxed font-medium">
            Monitor classroom enrollments, add curriculum courses, and check the lists of active students assigned to your specializations.
          </p>
        </div>
      </div>

      {/* Metrics Quick Roster */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* Specialized Specialization card */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Specialization</p>
          <h4 className="text-lg font-extrabold text-slate-800 dark:text-slate-200 mt-2 truncate" title={user.specialization}>
            {user.specialization}
          </h4>
          <span className="text-[10px] font-bold text-emerald-500 mt-1 block uppercase">academic department</span>
        </div>

        {/* Total Subjects */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Courses Taught</p>
          <h4 className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-2">
            {loading ? '...' : `${stats.coursesCount} Subjects`}
          </h4>
          <span className="text-[10px] font-bold text-emerald-500 mt-1 block uppercase">assigned class count</span>
        </div>

        {/* Total Class Students */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Active Students</p>
          <h4 className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-2">
            {loading ? '...' : `${stats.studentsCount} Students`}
          </h4>
          <span className="text-[10px] font-bold text-emerald-500 mt-1 block uppercase">total registered pupils</span>
        </div>

      </div>

      {/* Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Short list of teaching subjects (Takes 2 columns) */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-500" />
              Active Subjects Curriculum
            </h4>
            
            <button
              onClick={() => setActiveView('subjects')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
            >
              Add/Edit Courses
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="py-8 text-center">
              <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto" />
            </div>
          ) : courses.length === 0 ? (
            <p className="text-center py-8 text-xs text-slate-400 italic">
              No subjects assigned. Open **Manage Subjects** to register!
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {courses.map((c) => (
                <div key={c.id} className="py-3 flex justify-between items-center text-sm">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200">{c.name}</p>
                    <p className="text-xs text-slate-400 font-mono uppercase">{c.code}</p>
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 px-2 py-0.5 rounded-full uppercase">
                    active
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick links shortcuts (Takes 1 column) */}
        <div className="lg:col-span-1 space-y-4">
          
          <button
            onClick={() => setActiveView('students')}
            className="w-full p-5 rounded-2xl glass-card text-left border hover:border-emerald-500 group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <h5 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 text-sm">
              Student Details
              <ArrowRight className="w-3.5 h-3.5 text-emerald-500 group-hover:translate-x-1 transition-transform" />
            </h5>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
              Track student rosters registered in your classes, and explore students with zero registered courses.
            </p>
          </button>

          <button
            onClick={() => setActiveView('profile')}
            className="w-full p-5 rounded-2xl glass-card text-left border hover:border-teal-500 group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-500 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <UserCheck className="w-5 h-5" />
            </div>
            <h5 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 text-sm">
              Update Faculty Profile
              <ArrowRight className="w-3.5 h-3.5 text-teal-500 group-hover:translate-x-1 transition-transform" />
            </h5>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
              Edit specialization details, change account credentials and passwords.
            </p>
          </button>

        </div>

      </div>

    </div>
  );
}

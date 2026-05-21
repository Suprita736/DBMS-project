/**
 * ADMIN ANALYTICS DASHBOARD (pages/admin/AdminDashboard.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Integrates high-fidelity gradient dashboard panels, responsive visual card metrics,
 * and double SVG analytics powered by Recharts (Pie Chart & Bar Chart).
 * 
 * Features automatic database fetch calls to synchronize data dynamically
 * as soon as enrollments or registrations update!
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  BookOpen, 
  TrendingUp, 
  Percent, 
  Award,
  PieChart as PieIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load analytics payload from Express API
  const fetchAnalytics = () => {
    fetch('/api/admin/dashboard-analytics')
      .then(res => res.json())
      .then(payload => {
        setData(payload);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch dashboard analytics:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  const { stats, charts } = data || { stats: {}, charts: {} };
  
  // Calculate percentage of active students
  const activePercentage = stats.totalStudents > 0 
    ? Math.round((stats.enrolledCount / stats.totalStudents) * 100) 
    : 0;

  // Curated elegant color codes for charts
  const PIE_COLORS = ['#6366f1', '#f59e0b']; // Indigo & Amber
  const BAR_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b'];

  return (
    <div className="space-y-6">
      
      {/* Dashboard Greeting Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
          Admin Analysis Panel
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Real-time insights and database metrics overview.
        </p>
      </div>

      {/* Grid of 4 Stunning Premium Gradient Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Students Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-5 text-white shadow-lg shadow-indigo-500/10 glow-indigo">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-blue-100 uppercase tracking-widest">Total Students</p>
              <h3 className="text-3xl font-extrabold mt-1 tracking-tight">{stats.totalStudents}</h3>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-blue-100 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Enrolled database count</span>
          </div>
        </div>

        {/* Total Teachers Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 p-5 text-white shadow-lg shadow-teal-500/10 glow-indigo">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-emerald-100 uppercase tracking-widest">Total Teachers</p>
              <h3 className="text-3xl font-extrabold mt-1 tracking-tight">{stats.totalTeachers}</h3>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <Award className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-emerald-100 font-semibold">
            <Percent className="w-3.5 h-3.5" />
            <span>Faculties actively teaching</span>
          </div>
        </div>

        {/* Total Subjects Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 p-5 text-white shadow-lg shadow-purple-500/10 glow-indigo">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-violet-100 uppercase tracking-widest">Total Courses</p>
              <h3 className="text-3xl font-extrabold mt-1 tracking-tight">{stats.totalCourses}</h3>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-violet-100 font-semibold">
            <span>Specializations mapped</span>
          </div>
        </div>

        {/* Total Enrollments Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 to-rose-600 p-5 text-white shadow-lg shadow-rose-500/10 glow-indigo">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-amber-100 uppercase tracking-widest">Total Enrollments</p>
              <h3 className="text-3xl font-extrabold mt-1 tracking-tight">{stats.totalEnrollments}</h3>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-amber-100 font-semibold">
            <span>{activePercentage}% overall student activity</span>
          </div>
        </div>

      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Pie Chart: Enrollment Split (Takes 1 Column) */}
        <div className="lg:col-span-1 glass-card rounded-2xl p-5">
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 tracking-tight mb-4 flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-indigo-500" />
            Enrollment Proportion
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.enrollmentSplit}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {charts.enrollmentSplit.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    borderRadius: '12px', 
                    border: 'none', 
                    color: '#fff',
                    fontSize: '12px'
                  }} 
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-center text-xs font-semibold text-slate-500">
            📊 Enrolled vs Non-Enrolled student ratio
          </div>
        </div>

        {/* Bar Chart: Student Count per Subject (Takes 2 Columns) */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 tracking-tight mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            Course Registrations Distribution
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.courseDistribution}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" dark:stroke="#334155" />
                <XAxis dataKey="course_code" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    borderRadius: '12px', 
                    border: 'none', 
                    color: '#fff',
                    fontSize: '12px'
                  }} 
                  formatter={(value, name, props) => [value, props.payload.course_name]}
                />
                <Bar dataKey="student_count" fill="#6366f1" radius={[8, 8, 0, 0]}>
                  {charts.courseDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-center text-xs font-semibold text-slate-500">
            📚 Total number of student enrollments mapped per subject code
          </div>
        </div>

      </div>

      {/* Analytics Insights Banner */}
      <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 flex justify-between items-center flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-500 shrink-0" />
          <p className="text-xs text-indigo-700 dark:text-indigo-400 font-medium">
            **Data Trend Insight**: Out of **{stats.totalStudents} total students**, **{stats.enrolledCount} students** are registered in at least one course (**{activePercentage}%** participation rate).
          </p>
        </div>
        <button
          onClick={fetchAnalytics}
          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 underline cursor-pointer"
        >
          Force Sync Database
        </button>
      </div>

    </div>
  );
}

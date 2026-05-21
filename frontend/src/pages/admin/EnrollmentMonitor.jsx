/**
 * ENROLLMENT MONITORING PANEL (pages/admin/EnrollmentMonitor.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Features a split tracking board utilizing advanced SQL Joins and Subqueries.
 * - Tab A: Shows students enrolled in at least one course (Grouped list).
 * - Tab B: Shows students with ZERO active enrollments (Inactive tracking list).
 * 
 * Includes highlighted badges and warning icons.
 */

import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  FileWarning, 
  Search, 
  GraduationCap, 
  BookMarked,
  RefreshCw,
  UserX
} from 'lucide-react';

export default function EnrollmentMonitor() {
  const [activeTab, setActiveTab] = useState('enrolled'); // 'enrolled' | 'non-enrolled'
  const [data, setData] = useState({ enrolled: [], nonEnrolled: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchMonitoringData = () => {
    setLoading(true);
    fetch('/api/admin/monitoring')
      .then(res => res.json())
      .then(payload => {
        setData(payload);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch enrollment monitoring lists:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const activeList = activeTab === 'enrolled' ? data.enrolled : data.nonEnrolled;

  // Filter list matching search key
  const filteredList = activeList.filter(student => {
    return student.name.toLowerCase().includes(search.toLowerCase()) || 
           student.usn.toLowerCase().includes(search.toLowerCase()) ||
           (student.courses_enrolled && student.courses_enrolled.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <div className="space-y-6">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Enrollment Monitoring
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Relational DB integrity tracker dividing students into enrolled vs non-enrolled cohorts.
          </p>
        </div>
        
        <button
          onClick={fetchMonitoringData}
          className="flex items-center justify-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh List
        </button>
      </div>

      {/* Stats Quick Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        
        {/* Enrolled Students Card */}
        <button
          onClick={() => { setActiveTab('enrolled'); setSearch(''); }}
          className={`p-5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
            activeTab === 'enrolled'
              ? 'bg-gradient-to-r from-indigo-50/70 to-purple-50/70 dark:from-indigo-950/20 dark:to-purple-950/20 border-indigo-500/50 shadow-md ring-2 ring-indigo-500/20'
              : 'glass-card border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Cohort</p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-0.5">Enrolled Students</h4>
            </div>
            <span className="ml-auto text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {data.enrolled.length}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 font-medium">
            🔍 Verified students enrolled in at least one course in MySQL.
          </p>
        </button>

        {/* Inactive Students Card */}
        <button
          onClick={() => { setActiveTab('non-enrolled'); setSearch(''); }}
          className={`p-5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
            activeTab === 'non-enrolled'
              ? 'bg-gradient-to-r from-amber-50/70 to-rose-50/70 dark:from-amber-950/20 dark:to-rose-950/20 border-amber-500/50 shadow-md ring-2 ring-amber-500/20'
              : 'glass-card border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
              <FileWarning className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Inactive Cohort</p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-0.5">Non-Enrolled Students</h4>
            </div>
            <span className="ml-auto text-xl font-extrabold text-amber-600 dark:text-amber-400">
              {data.nonEnrolled.length}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 font-medium">
            ⚠️ Warning checklist: Students with zero course enrollments.
          </p>
        </button>

      </div>

      {/* Grid Search */}
      <div className="flex p-4 glass-card rounded-2xl">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4.5 h-4.5" />
          </div>
          <input
            type="text"
            placeholder={
              activeTab === 'enrolled' 
                ? "Search active students, USNs, or course codes..." 
                : "Search inactive students, USNs, or departments..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        ) : filteredList.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            📭 No students found in this category.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">USN</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Sem</th>
                  {activeTab === 'enrolled' ? (
                    <th className="px-6 py-4">Courses Active List</th>
                  ) : (
                    <th className="px-6 py-4">Alert Banner</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                {filteredList.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">{student.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold rounded-lg text-xs">
                        {student.usn}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold">{student.department}</td>
                    <td className="px-6 py-4 font-bold">{student.semester}</td>
                    {activeTab === 'enrolled' ? (
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <BookMarked className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="text-slate-600 dark:text-indigo-300 font-medium">
                            {student.courses_enrolled}
                          </span>
                        </div>
                      </td>
                    ) : (
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/30 text-rose-500 border border-rose-100 dark:border-rose-900/30 font-bold text-[10px] uppercase">
                          <UserX className="w-3.5 h-3.5" />
                          0 Subject enrollments
                        </span>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

/**
 * CLASSROOM STUDENT ROSTER (pages/teacher/StudentDetails.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Dual-tab integrity deck. Displays students enrolled in the teacher's classes,
 * and tracks students not enrolled in any course using subquery calculations.
 */

import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  FileWarning, 
  Search, 
  RefreshCw,
  BookMarked,
  UserX
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function StudentDetails() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('my-students'); // 'my-students' | 'not-enrolled'
  const [data, setData] = useState({ myStudents: [], notEnrolled: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchRoster = () => {
    if (!user) return;
    setLoading(true);
    fetch(`/api/teacher/students-monitoring/${user.id}`)
      .then(res => res.json())
      .then(payload => {
        setData(payload);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch teacher student roster:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRoster();
  }, [user]);

  const activeList = activeTab === 'my-students' ? data.myStudents : data.notEnrolled;

  // Filter list
  const filteredList = activeList.filter(student => {
    return student.name.toLowerCase().includes(search.toLowerCase()) ||
           student.usn.toLowerCase().includes(search.toLowerCase()) ||
           student.department.toLowerCase().includes(search.toLowerCase()) ||
           (student.course_name && student.course_name.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Student Roster Details
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor students attending your lectures, and guide students with zero active courses.
          </p>
        </div>

        <button
          onClick={fetchRoster}
          className="flex items-center justify-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Sync Roster
        </button>
      </div>

      {/* Tabs selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        
        <button
          onClick={() => { setActiveTab('my-students'); setSearch(''); }}
          className={`p-5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
            activeTab === 'my-students'
              ? 'bg-gradient-to-r from-emerald-50/70 to-teal-50/70 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-500/50 shadow-md ring-2 ring-emerald-500/20'
              : 'glass-card border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Class Cohort</p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-0.5">My Class Students</h4>
            </div>
            <span className="ml-auto text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {data.myStudents.length}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 font-medium">
            👨‍🎓 Students enrolled in subjects you are lecturing.
          </p>
        </button>

        <button
          onClick={() => { setActiveTab('not-enrolled'); setSearch(''); }}
          className={`p-5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
            activeTab === 'not-enrolled'
              ? 'bg-gradient-to-r from-amber-50/70 to-rose-50/70 dark:from-amber-950/20 dark:to-rose-950/20 border-amber-500/50 shadow-md ring-2 ring-amber-500/20'
              : 'glass-card border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
              <FileWarning className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Global Inactive</p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-0.5">Not Enrolled Anywhere</h4>
            </div>
            <span className="ml-auto text-xl font-extrabold text-amber-600 dark:text-amber-400">
              {data.notEnrolled.length}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 font-medium">
            ⚠️ Students who have zero active enrollments in the system.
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
              activeTab === 'my-students'
                ? "Search student name, USN, major, or course name..."
                : "Search inactive student name, USN, or department..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
          </div>
        ) : filteredList.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            📭 No students found in this roster.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">USN</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Semester</th>
                  {activeTab === 'my-students' ? (
                    <th className="px-6 py-4">Attending Course</th>
                  ) : (
                    <th className="px-6 py-4">Status Alert</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                {filteredList.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">{student.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold rounded-lg text-xs uppercase">
                        {student.usn}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold">{student.department}</td>
                    <td className="px-6 py-4 font-bold">{student.semester}</td>
                    {activeTab === 'my-students' ? (
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                          <BookMarked className="w-4 h-4 shrink-0 text-emerald-500" />
                          <span>{student.course_name} ({student.course_code})</span>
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

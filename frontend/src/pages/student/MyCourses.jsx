/**
 * STUDENT ENROLLED COURSES (pages/student/MyCourses.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Displays a clean, focused deck of subjects registered by the student.
 * Features a direct path to DROP courses dynamically with confirmation alerts.
 */

import React, { useState, useEffect } from 'react';
import { 
  BookMarked, 
  Trash2, 
  Award, 
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MyCourses() {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Fetch enrolled courses
  const fetchMyCourses = () => {
    if (!user) return;
    setLoading(true);
    fetch(`/api/student/my-courses/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setEnrolledCourses(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch enrolled courses:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMyCourses();
  }, [user]);

  // Drop course handler
  const handleDrop = async (subjectId) => {
    if (!window.confirm('⚠️ Are you sure you want to drop this subject? This action will purge your registration from the database.')) {
      return;
    }

    setActionLoadingId(subjectId);
    try {
      const response = await fetch('/api/student/drop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: user.id,
          subject_id: subjectId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to drop course');
      }

      fetchMyCourses();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            My Registered Subjects
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            A list of subjects you are currently enrolled in this term.
          </p>
        </div>

        <button
          onClick={fetchMyCourses}
          className="flex items-center justify-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Sync Roster
        </button>
      </div>

      {/* Grid of registered subjects */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : enrolledCourses.length === 0 ? (
        <div className="p-8 text-center glass-card border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl py-16 text-slate-400">
          📭 You are not enrolled in any courses yet. Go to **Browse Subjects** to register!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrolledCourses.map((course) => (
            <div 
              key={course.id} 
              className="rounded-2xl p-5 border border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-950/10 dark:to-purple-950/10 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-indigo-100 dark:bg-indigo-950/60 border border-indigo-200/50 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold rounded-lg text-xs">
                    {course.code}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    Registered
                  </span>
                </div>

                <h4 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 mt-3 tracking-tight">
                  {course.name}
                </h4>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Award className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Lecturer:</span>
                  <span className="text-slate-600 dark:text-slate-300 font-bold">{course.teacher_name || 'Unassigned'}</span>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleDrop(course.id)}
                  disabled={actionLoadingId === course.id}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  {actionLoadingId === course.id ? (
                    <div className="w-4 h-4 border-2 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      Drop Subject
                    </>
                  )}
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

/**
 * BROWSE SUBJECTS CATALOG (pages/student/BrowseSubjects.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Features beautiful dynamic card grids, micro-animated badge icons, and
 * single-click interactive Enroll/Drop actions.
 * 
 * Checks for composite unique key constraints in the database, preventing
 * duplicate enrollments while refreshing states instantly!
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  BookMarked, 
  Award, 
  Check, 
  Plus, 
  Trash2, 
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function BrowseSubjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null); // track which card button is loading

  // Fetch subjects with enrollment flag
  const fetchSubjects = () => {
    if (!user) return;
    setLoading(true);
    fetch(`/api/student/subjects?student_id=${user.id}`)
      .then(res => res.json())
      .then(data => {
        setSubjects(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch courses catalog:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchSubjects();
  }, [user]);

  // Handle single-click course enrollment
  const handleEnroll = async (subjectId) => {
    setActionLoadingId(subjectId);
    try {
      const response = await fetch('/api/student/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: user.id,
          subject_id: subjectId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to enroll');
      }

      // Re-fetch subjects list to update enroll status immediately
      fetchSubjects();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Handle single-click course drop
  const handleDrop = async (subjectId) => {
    if (!window.confirm('⚠️ Are you sure you want to drop this subject? All your records for this subject will be cleared.')) {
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

      // Re-fetch subjects list to update enroll status immediately
      fetchSubjects();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Search Filter
  const filteredSubjects = subjects.filter(sub => {
    return sub.name.toLowerCase().includes(search.toLowerCase()) ||
           sub.code.toLowerCase().includes(search.toLowerCase()) ||
           (sub.teacher_name && sub.teacher_name.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Browse Subjects Catalog
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search active courses and register/drop subjects in single-clicks.
          </p>
        </div>
        
        <button
          onClick={fetchSubjects}
          className="flex items-center justify-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Catalog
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
            placeholder="Search subjects by name, code, or teacher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Subject catalog Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          📭 No courses are currently available in the system catalog.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map((sub) => (
            <div 
              key={sub.id} 
              className={`rounded-2xl p-5 border flex flex-col justify-between transition-all duration-300 group ${
                sub.is_enrolled
                  ? 'bg-gradient-to-br from-indigo-50/20 to-purple-50/20 dark:from-indigo-950/10 dark:to-purple-950/10 border-indigo-500/30 shadow-md'
                  : 'glass-card border-slate-200 dark:border-slate-800 hover:scale-[1.01]'
              }`}
            >
              
              {/* Header: Course Code & Enroll Tag */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold rounded-lg text-xs">
                    {sub.code}
                  </span>
                  {sub.is_enrolled && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/30 px-2 py-0.5 rounded-full">
                      <Check className="w-3 h-3" />
                      Active Student
                    </span>
                  )}
                </div>

                {/* Course Name */}
                <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-200 mt-3 group-hover:text-indigo-500 transition-colors leading-tight">
                  {sub.name}
                </h4>

                {/* Faculty Card info */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <Award className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Lecturer:</span>
                    <span className="text-slate-600 dark:text-slate-300 font-bold truncate">
                      {sub.teacher_name || "Unassigned Faculty"}
                    </span>
                  </div>
                  {sub.teacher_name && (
                    <div className="pl-5.5 text-[10px] font-medium text-slate-400 truncate">
                      Specialty: {sub.specialization}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800">
                {sub.is_enrolled ? (
                  <button
                    onClick={() => handleDrop(sub.id)}
                    disabled={actionLoadingId === sub.id}
                    className="w-full flex items-center justify-center gap-2 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border border-rose-200/50 dark:border-rose-900/30 text-rose-500 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {actionLoadingId === sub.id ? (
                      <div className="w-4 h-4 border-2 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        Drop Subject
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => handleEnroll(sub.id)}
                    disabled={actionLoadingId === sub.id}
                    className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all duration-200 hover:scale-[1.01] cursor-pointer disabled:opacity-50"
                  >
                    {actionLoadingId === sub.id ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Enroll Course
                      </>
                    )}
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

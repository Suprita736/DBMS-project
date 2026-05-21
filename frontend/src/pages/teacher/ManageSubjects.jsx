/**
 * TEACHER ASSIGNED COURSES (pages/teacher/ManageSubjects.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Allows teachers to view and add course subjects directly.
 * Dynamically binds new subjects to the teacher's active ID automatically.
 * Ensures strict relational integrity while remaining easy to use!
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  BookOpen, 
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';

export default function ManageSubjects() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  
  const [error, setError] = useState('');

  // Fetch teacher's courses
  const fetchCourses = () => {
    if (!user) return;
    setLoading(true);
    fetch(`/api/teacher/subjects/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setCourses(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch teacher courses:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCourses();
  }, [user]);

  // Open modal
  const handleOpenAdd = () => {
    setName('');
    setCode('');
    setError('');
    setIsModalOpen(true);
  };

  // Add course
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !code) {
      setError('Course name and code are required.');
      return;
    }

    const payload = {
      name,
      code: code.toUpperCase().trim(),
      teacher_id: user.id // auto-assign to current teacher
    };

    try {
      const response = await fetch('/api/teacher/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register subject');
      }

      setIsModalOpen(false);
      fetchCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete course
  const handleDelete = async (id) => {
    if (!window.confirm('⚠️ Are you sure you want to delete this course? All active student registrations will be deleted.')) {
      return;
    }

    try {
      const response = await fetch(`/api/teacher/subjects/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete subject');
      }

      fetchCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  // Filter list
  const filteredCourses = courses.filter(c => {
    return c.name.toLowerCase().includes(search.toLowerCase()) ||
           c.code.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Manage My Subjects
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            View subjects assigned to you, add new course curriculums, or drop lessons.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-sm font-bold shadow-md cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Course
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
            placeholder="Search your subjects by name or course code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Table list */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            📭 You haven't registered any subjects yet. Click **Add Course** to get started!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4">Course ID</th>
                  <th className="px-6 py-4">Course Title</th>
                  <th className="px-6 py-4">Subject Code</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                {filteredCourses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">#{c.id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">{c.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-bold rounded-lg text-xs">
                        {c.code}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center">
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-500 cursor-pointer hover:scale-105 transition-transform"
                          title="Delete Course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register Class Course"
      >
        <form onSubmit={handleSave} className="space-y-4">
          
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Course Title</label>
              <input
                type="text"
                placeholder="e.g. Database Management Systems"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Subject Code</label>
              <input
                type="text"
                placeholder="e.g. 22CS41"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-emerald-500 uppercase"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold text-sm tracking-wide shadow-md transition-all duration-200 cursor-pointer mt-2"
          >
            Create Subject
          </button>
        </form>
      </Modal>

    </div>
  );
}

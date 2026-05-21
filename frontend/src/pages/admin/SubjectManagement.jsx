/**
 * SUBJECT/COURSE MANAGEMENT PANEL (pages/admin/SubjectManagement.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Performs complete CRUD on subjects. Includes dropdown selectors populated 
 * dynamically with teachers from the DB, demonstrating Foreign Key assignments
 * with standard SQL constraints.
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  BookOpen, 
  AlertCircle,
  Award
} from 'lucide-react';
import Modal from '../../components/Modal';

export default function SubjectManagement() {
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' | 'edit'
  const [selectedSubject, setSelectedSubject] = useState(null);
  
  // Form input fields
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [teacherId, setTeacherId] = useState('');
  
  const [error, setError] = useState('');

  // Fetch subjects and teachers
  const fetchData = async () => {
    setLoading(true);
    try {
      const subRes = await fetch('/api/admin/subjects');
      const subData = await subRes.json();
      setSubjects(subData);

      const teachRes = await fetch('/api/admin/teachers');
      const teachData = await teachRes.json();
      setTeachers(teachData);

      setLoading(false);
    } catch (err) {
      console.error('❌ Failed to fetch database lists:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Open modal for Adding
  const handleOpenAdd = () => {
    setModalType('add');
    setSelectedSubject(null);
    setName('');
    setCode('');
    setTeacherId('');
    setError('');
    setIsModalOpen(true);
  };

  // Open modal for Editing
  const handleOpenEdit = (subject) => {
    setModalType('edit');
    setSelectedSubject(subject);
    setName(subject.name);
    setCode(subject.code);
    setTeacherId(subject.teacher_id ? subject.teacher_id.toString() : '');
    setError('');
    setIsModalOpen(true);
  };

  // Save subject (Add/Update action)
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !code) {
      setError('Course name and unique code are required.');
      return;
    }

    const payload = {
      name,
      code: code.toUpperCase().trim(),
      teacher_id: teacherId === '' ? null : parseInt(teacherId)
    };

    try {
      const url = modalType === 'add' 
        ? '/api/admin/subjects' 
        : `/api/admin/subjects/${selectedSubject.id}`;
      
      const method = modalType === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save subject record');
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete subject record
  const handleDelete = async (id) => {
    if (!window.confirm('⚠️ Are you sure you want to delete this course? All active student enrollments for this course will be deleted permanently!')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/subjects/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete subject record');
      }

      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Filter subjects based on search input
  const filteredSubjects = subjects.filter(subject => {
    return subject.name.toLowerCase().includes(search.toLowerCase()) || 
           subject.code.toLowerCase().includes(search.toLowerCase()) ||
           (subject.teacher_name && subject.teacher_name.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Subject Management
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create subjects, modify details, and assign specialized teachers.
          </p>
        </div>
        
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-sm font-bold shadow-md cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Course
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex p-4 glass-card rounded-2xl">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4.5 h-4.5" />
          </div>
          <input
            type="text"
            placeholder="Search by course name, course code, or teacher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Database Grid list */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            📭 No courses registered in the system.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4">Course ID</th>
                  <th className="px-6 py-4">Course Name</th>
                  <th className="px-6 py-4">Course Code</th>
                  <th className="px-6 py-4">Assigned Instructor</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                {filteredSubjects.map((subject) => (
                  <tr key={subject.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">#{subject.id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">{subject.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/30 text-purple-600 dark:text-purple-400 font-bold rounded-lg text-xs">
                        {subject.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium">
                      {subject.teacher_name ? (
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <Award className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span>{subject.teacher_name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-xs">Unassigned (None)</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => handleOpenEdit(subject)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 cursor-pointer hover:scale-105 transition-transform"
                          title="Edit Course"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(subject.id)}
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

      {/* CRUD Add/Edit Modal Overlay */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalType === 'add' ? 'Register New Course' : 'Modify Course Record'}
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
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Course Code</label>
              <input
                type="text"
                placeholder="e.g. 22CS41"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 uppercase"
                disabled={modalType === 'edit'} // Subject codes are immutable keys
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Assign Teacher</label>
              <select
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="">-- No Teacher Assigned --</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.specialization})</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl font-bold text-sm tracking-wide shadow-md transition-all duration-200 cursor-pointer mt-2"
          >
            {modalType === 'add' ? 'Create Subject' : 'Save Changes'}
          </button>
        </form>
      </Modal>

    </div>
  );
}

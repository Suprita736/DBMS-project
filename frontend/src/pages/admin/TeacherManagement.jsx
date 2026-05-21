/**
 * TEACHER MANAGEMENT DECK (pages/admin/TeacherManagement.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Complete CRUD panels for faculties. Fits perfectly for university lab presentations,
 * showing standard relational DB entity modifications with complete query search blocks.
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  UserPlus, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import Modal from '../../components/Modal';

export default function TeacherManagement() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' | 'edit'
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  // Form input fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [specialization, setSpecialization] = useState('Computer Science');
  const [revealPasswordId, setRevealPasswordId] = useState(null);
  
  const [error, setError] = useState('');

  // Fetch all teachers
  const fetchTeachers = () => {
    setLoading(true);
    fetch('/api/admin/teachers')
      .then(res => res.json())
      .then(data => {
        setTeachers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch teachers:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // Open modal for Adding
  const handleOpenAdd = () => {
    setModalType('add');
    setSelectedTeacher(null);
    setName('');
    setUsername('');
    setPassword('');
    setSpecialization('Computer Science');
    setError('');
    setIsModalOpen(true);
  };

  // Open modal for Editing
  const handleOpenEdit = (teacher) => {
    setModalType('edit');
    setSelectedTeacher(teacher);
    setName(teacher.name);
    setUsername(teacher.username);
    setPassword(teacher.password);
    setSpecialization(teacher.specialization);
    setError('');
    setIsModalOpen(true);
  };

  // Save teacher (Add/Update action)
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !username || !password || !specialization) {
      setError('Please fill in all input fields.');
      return;
    }

    const payload = {
      name,
      username: username.toLowerCase().trim(),
      password,
      specialization
    };

    try {
      const url = modalType === 'add' 
        ? '/api/admin/teachers' 
        : `/api/admin/teachers/${selectedTeacher.id}`;
      
      const method = modalType === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save teacher record');
      }

      setIsModalOpen(false);
      fetchTeachers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete teacher record
  const handleDelete = async (id) => {
    if (!window.confirm('⚠️ Are you sure you want to delete this teacher? Their courses will be unassigned in the database.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/teachers/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete teacher record');
      }

      fetchTeachers();
    } catch (err) {
      alert(err.message);
    }
  };

  // Filter teachers based on search text
  const filteredTeachers = teachers.filter(teacher => {
    return teacher.name.toLowerCase().includes(search.toLowerCase()) || 
           teacher.specialization.toLowerCase().includes(search.toLowerCase()) ||
           teacher.username.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Teacher Management
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, edit, search, and delete teachers in the database.
          </p>
        </div>
        
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-sm font-bold shadow-md cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Teacher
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
            placeholder="Search by teacher name, specialization, or username..."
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
        ) : filteredTeachers.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            📭 No teachers found in the database.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4">Teacher ID</th>
                  <th className="px-6 py-4">Teacher Name</th>
                  <th className="px-6 py-4">Specialization</th>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Password</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                {filteredTeachers.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">#{teacher.id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">{teacher.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-bold rounded-lg text-xs uppercase">
                        {teacher.specialization}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-500">{teacher.username}</td>
                    <td className="px-6 py-4 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span>{revealPasswordId === teacher.id ? teacher.password : '••••••••'}</span>
                        <button 
                          onClick={() => setRevealPasswordId(revealPasswordId === teacher.id ? null : teacher.id)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          {revealPasswordId === teacher.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => handleOpenEdit(teacher)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 cursor-pointer hover:scale-105 transition-transform"
                          title="Edit Teacher"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(teacher.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-500 cursor-pointer hover:scale-105 transition-transform"
                          title="Delete Teacher"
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
        title={modalType === 'add' ? 'Register New Faculty' : 'Modify Faculty Record'}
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
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Full Teacher Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. Ramesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Specialization</label>
              <select
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="Computer Science">Computer Science & Eng</option>
                <option value="Electronics & Comm">Electronics & Comm Eng</option>
                <option value="Information Science">Information Science & Eng</option>
                <option value="Data Science">Data Science Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
              </select>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 my-2" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Portal Username</label>
                <input
                  type="text"
                  placeholder="e.g. ramesh"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 lowercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Portal Password</label>
                <input
                  type="text"
                  placeholder="e.g. password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl font-bold text-sm tracking-wide shadow-md transition-all duration-200 cursor-pointer mt-2"
          >
            {modalType === 'add' ? 'Register Teacher' : 'Save Changes'}
          </button>
        </form>
      </Modal>

    </div>
  );
}

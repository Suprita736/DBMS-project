/**
 * STUDENT MANAGEMENT PANEL (pages/admin/StudentManagement.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Elegant CRUD dashboard displaying students in a clear table.
 * Includes interactive modal inputs, query filters, USN validation check fields,
 * and a password reveal toggle inside student accounts.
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

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [semFilter, setSemFilter] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' | 'edit'
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // Form input fields
  const [name, setName] = useState('');
  const [usn, setUsn] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [semester, setSemester] = useState('4');
  const [revealPasswordId, setRevealPasswordId] = useState(null);
  
  const [error, setError] = useState('');

  // Fetch all students
  const fetchStudents = () => {
    setLoading(true);
    fetch('/api/admin/students')
      .then(res => res.json())
      .then(data => {
        setStudents(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Failed to fetch students:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Open modal for Adding
  const handleOpenAdd = () => {
    setModalType('add');
    setSelectedStudent(null);
    setName('');
    setUsn('');
    setUsername('');
    setPassword('');
    setDepartment('Computer Science');
    setSemester('4');
    setError('');
    setIsModalOpen(true);
  };

  // Open modal for Editing
  const handleOpenEdit = (student) => {
    setModalType('edit');
    setSelectedStudent(student);
    setName(student.name);
    setUsn(student.usn);
    setUsername(student.username);
    setPassword(student.password);
    setDepartment(student.department);
    setSemester(student.semester.toString());
    setError('');
    setIsModalOpen(true);
  };

  // Save student (Add/Update action)
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !usn || !username || !password || !department || !semester) {
      setError('Please fill in all input fields.');
      return;
    }

    const payload = {
      name,
      usn: usn.toUpperCase().trim(),
      username: username.toLowerCase().trim(),
      password,
      department,
      semester: parseInt(semester)
    };

    try {
      const url = modalType === 'add' 
        ? '/api/admin/students' 
        : `/api/admin/students/${selectedStudent.id}`;
      
      const method = modalType === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save student record');
      }

      setIsModalOpen(false);
      fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete student record
  const handleDelete = async (id) => {
    if (!window.confirm('⚠️ Are you sure you want to delete this student? All their enrollments will be deleted permanently!')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/students/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete student record');
      }

      fetchStudents();
    } catch (err) {
      alert(err.message);
    }
  };

  // Filter students array based on search and semester selectors
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase()) || 
                          student.usn.toLowerCase().includes(search.toLowerCase()) ||
                          student.username.toLowerCase().includes(search.toLowerCase());
    
    const matchesSem = semFilter === '' || student.semester.toString() === semFilter;
    
    return matchesSearch && matchesSem;
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Student Management
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, edit, search, and delete students in the database.
          </p>
        </div>
        
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-sm font-bold shadow-md cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Student
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 p-4 glass-card rounded-2xl">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4.5 h-4.5" />
          </div>
          <input
            type="text"
            placeholder="Search by student name, USN, or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        
        <select
          value={semFilter}
          onChange={(e) => setSemFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-600 dark:text-slate-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
        >
          <option value="">All Semesters</option>
          <option value="1">1st Semester</option>
          <option value="2">2nd Semester</option>
          <option value="3">3rd Semester</option>
          <option value="4">4th Semester</option>
          <option value="5">5th Semester</option>
          <option value="6">6th Semester</option>
          <option value="7">7th Semester</option>
          <option value="8">8th Semester</option>
        </select>
      </div>

      {/* Database Grid list */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            📭 No students found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">USN</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Sem</th>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Password</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">#{student.id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100">{student.name}</td>
                    <td className="px-6 py-4"><span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold rounded-lg text-xs uppercase">{student.usn}</span></td>
                    <td className="px-6 py-4">{student.department}</td>
                    <td className="px-6 py-4 font-bold">{student.semester}</td>
                    <td className="px-6 py-4 font-medium text-slate-500">{student.username}</td>
                    <td className="px-6 py-4 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span>{revealPasswordId === student.id ? student.password : '••••••••'}</span>
                        <button 
                          onClick={() => setRevealPasswordId(revealPasswordId === student.id ? null : student.id)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          {revealPasswordId === student.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => handleOpenEdit(student)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 cursor-pointer hover:scale-105 transition-transform"
                          title="Edit Student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(student.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-500 cursor-pointer hover:scale-105 transition-transform"
                          title="Delete Student"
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
        title={modalType === 'add' ? 'Register New Student' : 'Modify Student Record'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Full Student Name</label>
              <input
                type="text"
                placeholder="e.g. Aarav Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">USN (University ID)</label>
              <input
                type="text"
                placeholder="e.g. 1RV22CS001"
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 uppercase"
                disabled={modalType === 'edit'} // USNs should be immutable keys
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {[1,2,3,4,5,6,7,8].map(s => (
                  <option key={s} value={s}>{s}th Semester</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="Computer Science">Computer Science & Eng</option>
                <option value="Electronics & Comm">Electronics & Comm Eng</option>
                <option value="Information Science">Information Science & Eng</option>
                <option value="Data Science">Data Science Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
              </select>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 col-span-2 my-2" />

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Portal Username</label>
              <input
                type="text"
                placeholder="e.g. aarav"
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

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl font-bold text-sm tracking-wide shadow-md transition-all duration-200 cursor-pointer"
          >
            {modalType === 'add' ? 'Register Student' : 'Save Changes'}
          </button>
        </form>
      </Modal>

    </div>
  );
}

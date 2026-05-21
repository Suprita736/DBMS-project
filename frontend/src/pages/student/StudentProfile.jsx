/**
 * STUDENT PROFILE SETTING (pages/student/StudentProfile.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Allows students to modify their account configurations.
 * Prevents tampering with university records (USN, Semester, Dept) using lock features,
 * while allowing full editing of name, username, and password.
 * 
 * Invokes 'updateUserProfile' in AuthContext to synchronize the navbar/sidebar state instantly!
 */

import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function StudentProfile() {
  const { user, updateUserProfile } = useAuth();
  
  // Input fields
  const [name, setName] = useState(user ? user.name : '');
  const [username, setUsername] = useState(user ? user.username : '');
  const [password, setPassword] = useState(''); // leave blank for password visibility
  const [revealPassword, setRevealPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !username || !password) {
      setError('Please fill in all fields (specify active password to update).');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/student/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update profile settings.');
      }

      // Synchronize context and localStorage
      updateUserProfile({ name, username, password });
      setSuccess('Profile credentials updated successfully!');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
          Account Configurations
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Modify your profile name, customize portal credentials, or change your password.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 md:p-8 space-y-6">
        
        {/* Alerts */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Core fields info */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* Student Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                Full Student Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Locked fields */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                University USN (Locked)
              </label>
              <input
                type="text"
                value={user.usn}
                disabled
                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-xl text-sm font-mono text-slate-400 dark:text-slate-500 cursor-not-allowed uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                Term Semester (Locked)
              </label>
              <input
                type="text"
                value={`${user.semester}th Semester`}
                disabled
                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-xl text-sm text-slate-400 dark:text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                Department (Locked)
              </label>
              <input
                type="text"
                value={user.department}
                disabled
                className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-xl text-sm text-slate-400 dark:text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2 border-t border-slate-100 dark:border-slate-800/80 my-2" />

            {/* Portal Username */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                Portal Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500 lowercase"
              />
            </div>

            {/* Portal Password */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5 pl-0.5">
                Portal Password / Password Confirmation
              </label>
              <div className="relative">
                <input
                  type={revealPassword ? 'text' : 'password'}
                  placeholder="Specify new or active password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
                
                <button
                  type="button"
                  onClick={() => setRevealPassword(!revealPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {revealPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl font-bold text-sm shadow-md transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Profile Changes
              </>
            )}
          </button>
        </form>

      </div>

    </div>
  );
}

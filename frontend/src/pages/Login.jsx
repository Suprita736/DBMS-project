/**
 * DYNAMIC MULTI-ROLE LOGIN PORTAL (pages/Login.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Features breathtaking sunset-to-indigo animated gradients, glassmorphism card decks,
 * smooth sliding role tabs, inline input icons, and a secure password toggle.
 * 
 * Provides an outstanding credential tooltip deck for examiners to immediately log in
 * during a live mini-project viva demonstration.
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Briefcase, 
  LockKeyhole,
  CheckCircle2,
  FolderOpen
} from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const [role, setRole] = useState('student'); // 'student' | 'teacher' | 'admin'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('Please fill in all credential fields.');
      return;
    }

    setLoading(true);
    try {
      await login(username, password, role);
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Pre-configured login credentials helper for demonstration quick-fill
  const quickFill = (uname, pwd) => {
    setUsername(uname);
    setPassword(pwd);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 relative overflow-hidden bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950">
      
      {/* Background visual geometric decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

      {/* Main Core container */}
      <div className="w-full max-w-md z-10">
        
        {/* Title Brand Banner */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 mb-3 hover:scale-105 transition-transform duration-300">
            <GraduationCap className="w-9 h-9" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
            EduPortal
          </h1>
          <p className="text-sm font-medium text-slate-400 mt-1.5">
            Student Course Management DBMS Mini-Project
          </p>
        </div>

        {/* Dynamic Frosted Login Deck */}
        <div className="bg-slate-900/60 dark:bg-slate-950/70 border border-slate-700/40 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
          
          {/* Tab Selector */}
          <div className="flex p-1 bg-slate-800/80 rounded-2xl mb-6 border border-slate-700/30">
            {['student', 'teacher', 'admin'].map((tabRole) => (
              <button
                key={tabRole}
                type="button"
                onClick={() => {
                  setRole(tabRole);
                  setUsername('');
                  setPassword('');
                  setError('');
                }}
                className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                  role === tabRole
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tabRole}
              </button>
            ))}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2">
              <LockKeyhole className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Credential input form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username Input Container */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-1">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4.5 h-4.5" />
                </div>
                <input
                  type="text"
                  placeholder={`Enter ${role} username`}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Password Input Container */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                />
                
                {/* Password Toggle Eye Widget */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-indigo-500/10 transition-all duration-300 cursor-pointer disabled:opacity-50 mt-2 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                `Login as ${role.charAt(0).toUpperCase() + role.slice(1)}`
              )}
            </button>
          </form>

          {/* Quick-fill Demonstration helper (Extremely helpful for Vivas!) */}
          <div className="mt-6 pt-5 border-t border-slate-800/80">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500" />
              Viva Demonstration Quick Logins
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {role === 'student' && (
                <>
                  <button 
                    onClick={() => quickFill('aarav', 'password')}
                    className="py-1 px-1.5 rounded-lg bg-indigo-505/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold hover:bg-indigo-500/20 cursor-pointer text-center truncate"
                  >
                    Aarav (CS)
                  </button>
                  <button 
                    onClick={() => quickFill('neha', 'password')}
                    className="py-1 px-1.5 rounded-lg bg-indigo-505/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold hover:bg-indigo-500/20 cursor-pointer text-center truncate"
                  >
                    Neha (CS)
                  </button>
                  <button 
                    onClick={() => quickFill('sanjay', 'password')}
                    className="py-1 px-1.5 rounded-lg bg-yellow-505/10 border border-yellow-500/20 text-yellow-400 text-[10px] font-semibold hover:bg-yellow-500/20 cursor-pointer text-center truncate"
                    title="0 Enrollments Student"
                  >
                    Sanjay (0 Courses)
                  </button>
                </>
              )}
              {role === 'teacher' && (
                <>
                  <button 
                    onClick={() => quickFill('ramesh', 'password')}
                    className="py-1 px-1.5 rounded-lg bg-indigo-505/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold hover:bg-indigo-500/20 cursor-pointer text-center truncate"
                  >
                    Ramesh (CS)
                  </button>
                  <button 
                    onClick={() => quickFill('priya', 'password')}
                    className="py-1 px-1.5 rounded-lg bg-indigo-505/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold hover:bg-indigo-500/20 cursor-pointer text-center truncate"
                  >
                    Priya (EC)
                  </button>
                  <button 
                    onClick={() => quickFill('anil', 'password')}
                    className="py-1 px-1.5 rounded-lg bg-indigo-505/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold hover:bg-indigo-500/20 cursor-pointer text-center truncate"
                  >
                    Anil (IS)
                  </button>
                </>
              )}
              {role === 'admin' && (
                <button 
                  onClick={() => quickFill('admin', 'admin')}
                  className="col-span-3 py-1.5 px-3 rounded-lg bg-indigo-505/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold hover:bg-indigo-500/20 cursor-pointer text-center"
                >
                  Admin (admin / admin)
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Footer Info */}
        <p className="text-center text-[10px] font-semibold text-slate-500 uppercase tracking-widest mt-8">
          Designed for DBMS Lab Mini Project Evaluation © 2026
        </p>

      </div>
    </div>
  );
}

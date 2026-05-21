/**
 * AUTHENTICATION SESSION CONTEXT (context/AuthContext.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Tracks active student, teacher, or admin sessions.
 * Communicates with the Express API and persists profiles in localStorage.
 * Ensures the app provides role-based access control dynamically.
 */

import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load session from localStorage on application mount
  useEffect(() => {
    const savedUser = localStorage.getItem('eduportal_session');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved session:', e);
        localStorage.removeItem('eduportal_session');
      }
    }
    setLoading(false);
  }, []);

  /**
   * Action login to authenticate user against backend.
   * 
   * @param {string} username 
   * @param {string} password 
   * @param {string} role - 'student' | 'teacher' | 'admin'
   */
  const login = async (username, password, role) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      if (data.success && data.user) {
        setUser(data.user);
        localStorage.setItem('eduportal_session', JSON.stringify(data.user));
        return { success: true };
      } else {
        throw new Error('Authentication failed');
      }
    } catch (error) {
      console.error('🔑 AuthContext Login Error:', error.message);
      throw error;
    }
  };

  /**
   * Clears active session state and triggers redirect to login.
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem('eduportal_session');
  };

  /**
   * Helper to synchronize React context state when a student/teacher
   * updates their own profile details.
   */
  const updateUserProfile = (updatedUser) => {
    const newUserData = { ...user, ...updatedUser };
    setUser(newUserData);
    localStorage.setItem('eduportal_session', JSON.stringify(newUserData));
  };

  const value = {
    user,
    role: user ? user.role : null,
    isAuthenticated: !!user,
    login,
    logout,
    updateUserProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Custom hook to consume the Auth context easily
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

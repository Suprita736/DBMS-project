/**
 * DARK/LIGHT THEME SWITCHER (components/ThemeToggle.jsx)
 * 
 * DESIGN HIGHLIGHT:
 * Modifies the DOM classList ('dark') of the document element.
 * Remembers the student's theme preference using localStorage.
 * Adds fluid transition rotations to the Lucide Sun and Moon icons.
 */

import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(false);

  // Sync theme status on load
  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark' || 
                   (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !darkMode;
    setDarkMode(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all duration-300 ease-in-out shadow-sm border border-slate-200/50 dark:border-slate-700/50 cursor-pointer focus:outline-none"
      title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
      id="theme-toggle-btn"
    >
      <div className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        {darkMode ? (
          <Sun className="w-5 h-5 text-amber-400 rotate-0 transition-transform duration-500 ease-out" />
        ) : (
          <Moon className="w-5 h-5 text-indigo-600 rotate-0 transition-transform duration-500 ease-out" />
        )}
      </div>
    </button>
  );
}

import React from 'react';
import { useTheme } from '../context/ThemeContext';

const Settings = () => {
  const { theme, setLightTheme, setDarkTheme } = useTheme();

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold">Settings</h1>

      <div className="card">
        <h2 className="text-xl font-bold mb-4">Appearance</h2>
        <div className="space-y-3">
          <button
            onClick={setLightTheme}
            className={`w-full p-4 border rounded-lg text-left ${theme === 'light' ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600'}`}
          >
            <div className="font-medium">Light Mode</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Use light theme</div>
          </button>
          <button
            onClick={setDarkTheme}
            className={`w-full p-4 border rounded-lg text-left ${theme === 'dark' ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600'}`}
          >
            <div className="font-medium">Dark Mode</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Use dark theme</div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;

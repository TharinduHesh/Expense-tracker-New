import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  FiHome, FiList, FiTag, FiPieChart, FiTrendingUp, 
  FiSettings, FiMoon, FiSun, FiCreditCard, FiRepeat
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const Layout = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', path: '/', icon: FiHome },
    { name: 'Transactions', path: '/transactions', icon: FiList },
    { name: 'Transfer', path: '/transfer', icon: FiRepeat },
    { name: 'Accounts', path: '/accounts', icon: FiCreditCard },
    { name: 'Categories', path: '/categories', icon: FiTag },
    { name: 'Budgets', path: '/budgets', icon: FiPieChart },
    { name: 'Analytics', path: '/analytics', icon: FiTrendingUp },
    { name: 'Settings', path: '/settings', icon: FiSettings },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center h-16 px-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">
              💰 Expense Tracker
            </h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    active
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Theme toggle */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={toggleTheme}
              className="w-full btn btn-secondary flex items-center justify-center"
            >
              {theme === 'dark' ? (
                <>
                  <FiSun className="w-4 h-4 mr-2" />
                  Light Mode
                </>
              ) : (
                <>
                  <FiMoon className="w-4 h-4 mr-2" />
                  Dark Mode
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pl-64">
        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;

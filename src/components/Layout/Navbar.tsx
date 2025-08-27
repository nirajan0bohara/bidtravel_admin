import React from 'react';
import { Menu, Sun, Moon, ChevronDown } from 'lucide-react';
import { Admin } from '../../types/admin';

interface NavbarProps {
  admin: Admin | null;
  onMenuClick: () => void;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ admin, onMenuClick, onLogout, theme, onThemeToggle }) => {
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-10 py-4 bg-white shadow-sm dark:bg-gray-800 transition-colors duration-200">
      <div className="container flex items-center justify-between h-full px-6 mx-auto">
        {/* Mobile menu button */}
        <button 
          className="p-1 mr-5 -ml-1 rounded-md lg:hidden focus:outline-none focus:shadow-outline-purple"
          onClick={onMenuClick}
        >
          <Menu className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>

        {/* Search bar */}
        <div className="flex justify-center flex-1 lg:mr-32">
          <div className="relative w-full max-w-xl mr-6 focus-within:text-blue-600">
            <div className="absolute inset-y-0 flex items-center pl-3">
              <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"></path>
              </svg>
            </div>
            <input
              className="w-full pl-10 pr-3 py-2 text-sm text-gray-700 placeholder-gray-500 bg-gray-100 border-0 rounded-md dark:placeholder-gray-400 dark:focus:placeholder-gray-500 dark:bg-gray-700 dark:text-gray-200 focus:placeholder-gray-500 focus:bg-white focus:border-blue-300 focus:outline-none focus:shadow-outline-blue form-input"
              type="text"
              placeholder="Search for users, agencies..."
              aria-label="Search"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Theme toggler */}
          <button
            onClick={onThemeToggle}
            className="p-2 text-gray-600 rounded-lg hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {/* Notifications */}
          {/* <button
            className="p-2 text-gray-600 bg-gray-100 rounded-lg hover:text-gray-900 hover:bg-gray-200 dark:text-gray-400 dark:bg-gray-700 dark:hover:text-white dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 relative"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-0 right-0 inline-block w-3 h-3 transform translate-x-1 -translate-y-1 bg-red-500 rounded-full"></span>
          </button> */}

          {/* Profile menu */}
          <div className="relative">
            <button
              className="flex items-center space-x-2 relative focus:outline-none"
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              aria-label="Account"
              aria-haspopup="true"
            >
              <img
                className="w-8 h-8 rounded-full object-cover"
                src={admin?.avatar || "https://images.pexels.com/photos/1126993/pexels-photo-1126993.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"}
                alt="Profile"
              />
              <div className="hidden md:flex md:items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {admin?.name || 'Admin'}
                </span>
                <ChevronDown className="w-4 h-4 ml-1 text-gray-500" />
              </div>
            </button>

            {profileMenuOpen && (
              <div
                className="absolute right-0 w-48 mt-2 py-2 bg-white rounded-md shadow-xl z-20 dark:bg-gray-800"
                onClick={() => setProfileMenuOpen(false)}
              >
                <a
                  href="#profile"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Profile
                </a>
                <a
                  href="#settings"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Settings
                </a>
                <button
                  onClick={onLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
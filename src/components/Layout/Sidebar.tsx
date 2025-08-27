import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, Briefcase, X, BarChart4, Settings, HelpCircle } from 'lucide-react';
import { BriefcaseIcon } from '../../components/UI/Icons';

interface SidebarProps {
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const navLinkClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center px-4 py-3 transition-colors duration-200 rounded-lg ${
      isActive 
        ? 'text-white bg-blue-600 hover:bg-blue-700' 
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
    }`;

  return (
    <div className="flex flex-col h-full py-4">
      <div className="flex items-center justify-between px-4 mb-6">
        <div className="flex items-center space-x-2">
          <BriefcaseIcon className="h-8 w-8 text-blue-600" />
          <span className="text-xl font-bold text-gray-800 dark:text-white">BidTravel</span>
        </div>
        <button 
          onClick={onClose}
          className="lg:hidden p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 px-2 space-y-1">
        <NavLink to="/" className={navLinkClass} onClick={onClose}>
          <Home size={20} className="mr-3" />
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink to="/users" className={navLinkClass} onClick={onClose}>
          <Users size={20} className="mr-3" />
          <span>Users</span>
        </NavLink>
        
        <NavLink to="/agencies" className={navLinkClass} onClick={onClose}>
          <Briefcase size={20} className="mr-3" />
          <span>Travel Agencies</span>
        </NavLink>

        <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
            Analytics
          </div>
          
          <NavLink to="#reports" className={navLinkClass({ isActive: false })} onClick={onClose}>
            <BarChart4 size={20} className="mr-3" />
            <span>Reports</span>
          </NavLink>
        </div>

        <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
            Settings
          </div>
          
          <NavLink to="#settings" className={navLinkClass({ isActive: false })} onClick={onClose}>
            <Settings size={20} className="mr-3" />
            <span>Settings</span>
          </NavLink>
          
          <NavLink to="#help" className={navLinkClass({ isActive: false })} onClick={onClose}>
            <HelpCircle size={20} className="mr-3" />
            <span>Help & Support</span>
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
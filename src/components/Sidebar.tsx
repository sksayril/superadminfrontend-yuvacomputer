import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Settings,
  Building2,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { superAdminAPI } from '../api';
import { useState } from 'react';

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Building2, label: 'Branches', path: '/branches' },
  { icon: BookOpen, label: 'Courses', path: '/courses' },
  { icon: Users, label: 'Teachers', path: '/teachers' },
  { icon: GraduationCap, label: 'Students', path: '/students' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function Sidebar({ isCollapsed, toggleSidebar }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await superAdminAPI.logout();
      // Redirect to login page after successful logout
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if API call fails, clear local storage and redirect
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`bg-gradient-to-b from-blue-900 via-blue-900 to-blue-950 text-white h-screen fixed left-0 top-0 transition-all duration-300 flex flex-col shadow-2xl ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header with logo */}
      <div className="p-5 flex items-center justify-between border-b border-blue-800/50 bg-blue-900/50 backdrop-blur-sm">
        {!isCollapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30 transform hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight">Akademi</span>
              <span className="text-xs text-blue-300 font-medium">School Management</span>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto shadow-lg shadow-orange-500/30">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
        )}
      </div>

      {/* Toggle button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-8 bg-white text-blue-900 rounded-full p-1.5 shadow-xl hover:bg-gray-50 hover:scale-110 transition-all duration-200 z-10 border-2 border-blue-200"
        aria-label="Toggle sidebar"
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>

      {/* Navigation menu */}
      <nav className="flex-1 py-4 overflow-y-auto scrollbar-thin">
        <ul className="space-y-1.5 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`group flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 relative ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-700 to-blue-800 text-white shadow-lg shadow-blue-900/50 scale-[1.02]'
                      : 'text-blue-100 hover:bg-blue-800/60 hover:text-white hover:translate-x-1'
                  } ${isCollapsed ? 'justify-center' : ''}`}
                  title={isCollapsed ? item.label : ''}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-orange-500 rounded-r-full shadow-lg shadow-orange-500/50" />
                  )}
                  <Icon
                    className={`w-5 h-5 flex-shrink-0 transition-transform ${
                      isActive ? 'text-white scale-110' : 'text-blue-300 group-hover:text-white group-hover:scale-110'
                    }`}
                  />
                  {!isCollapsed && (
                    <span className={`text-sm font-medium transition-all ${
                      isActive ? 'text-white' : 'text-blue-200 group-hover:text-white'
                    }`}>
                      {item.label}
                    </span>
                  )}
                  {/* Hover effect dot */}
                  {!isActive && !isCollapsed && (
                    <div className="ml-auto w-1.5 h-1.5 bg-blue-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout button */}
      <div className="p-3 border-t border-blue-800/50 bg-blue-900/30 backdrop-blur-sm">
        <button
          onClick={handleLogout}
          disabled={loading}
          className={`group w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-blue-100 hover:bg-red-600/20 hover:text-red-300 hover:border-red-500/30 border border-transparent disabled:opacity-50 disabled:cursor-not-allowed ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title={isCollapsed ? 'Logout' : ''}
        >
          <LogOut className={`w-5 h-5 flex-shrink-0 transition-transform ${
            loading ? 'animate-pulse' : 'group-hover:rotate-12 group-hover:scale-110'
          }`} />
          {!isCollapsed && (
            <span className="text-sm font-medium">
              {loading ? 'Logging out...' : 'Logout'}
            </span>
          )}
        </button>
      </div>

      {/* Footer info */}
      {!isCollapsed && (
        <div className="p-4 border-t border-blue-800/50 bg-blue-900/30 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-blue-300 font-medium">
              Akademi - School Management
            </div>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50" />
          </div>
          <div className="flex items-center justify-between">
            <div className="text-xs text-blue-400">Version 3.5.0</div>
            <div className="text-xs text-blue-500">© 2024</div>
          </div>
        </div>
      )}
    </div>
  );
}

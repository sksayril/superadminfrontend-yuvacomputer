import { useState } from 'react';
import { Search, Bell, Mail as MailIcon, Settings, User } from 'lucide-react';
import { tokenManager } from '../api';
import ProfileModal from './ProfileModal';

export default function Header() {
  const [showProfileModal, setShowProfileModal] = useState(false);

  const getUserEmail = (): string => {
    return localStorage.getItem('user_email') || 'user@example.com';
  };

  const getUserName = (): string => {
    return localStorage.getItem('user_name') || 'Super Admin';
  };

  const getUserRole = (): string => {
    return tokenManager.getRole() || 'SUPER_ADMIN';
  };

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <MailIcon className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center space-x-2 hover:bg-gray-100 rounded-lg p-1 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {showProfileModal && (
        <ProfileModal
          onClose={() => setShowProfileModal(false)}
          name={getUserName()}
          email={getUserEmail()}
          role={getUserRole()}
        />
      )}
    </>
  );
}

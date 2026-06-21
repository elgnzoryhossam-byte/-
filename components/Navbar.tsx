
import React from 'react';
import { User } from '../types';
import { LogOut, LayoutDashboard, Send } from 'lucide-react';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onNavigate: (page: 'submit' | 'view') => void;
  currentPage: string;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onNavigate, currentPage }) => {
  const isAdminOrOwner = user.role === 'ADMIN' || user.role === 'OWNER';

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <div className="flex items-center gap-3 ml-8">
              <img src="logo.png" alt="Logo" className="h-14 w-auto object-contain" />
              <div className="hidden lg:block border-r pr-3 border-gray-300">
                <span className="text-lg font-bold text-blue-800 block leading-tight">مخازن الإنتاج التام</span>
                <span className="text-xs text-blue-600 font-semibold uppercase tracking-wider">الشركة العربية</span>
              </div>
            </div>
            
            <div className="hidden md:flex space-x-2 space-x-reverse">
              <button
                onClick={() => onNavigate('submit')}
                className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                  currentPage === 'submit' ? 'bg-blue-700 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Send size={18} />
                تقديم مقترح
              </button>
              {isAdminOrOwner && (
                <button
                  onClick={() => onNavigate('view')}
                  className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                    currentPage === 'view' ? 'bg-blue-700 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <LayoutDashboard size={18} />
                  عرض المقترحات
                </button>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900">{user.name}</p>
              <p className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold border border-blue-100">
                {user.role === 'OWNER' ? 'مدير عام (OWNER)' : user.role === 'ADMIN' ? 'مسؤول (ADMIN)' : 'موظف'}
              </p>
            </div>
            <button
              onClick={onLogout}
              className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100"
              title="تسجيل الخروج"
            >
              <LogOut size={22} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

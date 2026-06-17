import { User, Page } from '../types';
import { Home, User as UserIcon, Bell, LogOut, MessageSquareCode, Sparkles, LogIn } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  currentPage: Page;
  onNavigate: (page: Page, params?: any) => void;
  onLogout: () => void;
}

export default function Navbar({ currentUser, currentPage, onNavigate, onLogout }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div
          onClick={() => onNavigate(currentUser ? 'feed' : 'landing')}
          className="flex items-center space-x-2.5 cursor-pointer group"
        >
          <div className="bg-gradient-to-tr from-indigo-500 to-indigo-600 p-2 rounded-xl text-white shadow-indigo-500/10 shadow-md group-hover:scale-105 transition-all">
            <MessageSquareCode className="w-5.5 h-5.5" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-slate-900 to-indigo-600 bg-clip-text text-transparent">
            Yo-Chat
          </span>
        </div>

        {/* Navigation Items */}
        <div className="flex items-center space-x-1 sm:space-x-3">
          {currentUser ? (
            <>
              {/* Home / Feed */}
              <button
                onClick={() => onNavigate('feed')}
                className={`flex items-center space-x-2 py-2 px-3.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  currentPage === 'feed'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                    : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-800'
                }`}
              >
                <Home className="w-4 h-4" />
                <span className="hidden md:inline">Home</span>
              </button>

              {/* Notifications Placeholder */}
              <div className="relative group">
                <button
                  onClick={() => alert("Notification Center: You have no new alerts. Stay tuned!")}
                  className="flex items-center space-x-2 py-2 px-3.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-100/80 hover:text-slate-800 transition-all cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  <span className="hidden md:inline">Alerts</span>
                </button>
                <span className="absolute top-1.5 right-2 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-white group-hover:scale-110 transition-all" />
              </div>

              {/* Profile */}
              <button
                onClick={() => onNavigate('profile', { id: currentUser._id })}
                className={`flex items-center space-x-2 py-2 px-3.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  currentPage === 'profile'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                    : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-800'
                }`}
              >
                <img
                  src={currentUser.profileImage}
                  alt={currentUser.displayName}
                  className="w-4.5 h-4.5 rounded-full object-cover ring-1 ring-slate-200"
                />
                <span className="hidden md:inline">My Space</span>
              </button>

              {/* Logout */}
              <button
                onClick={onLogout}
                className="flex items-center space-x-2 py-2 px-3.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer border border-transparent hover:border-rose-100"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              {/* Public users links */}
              <button
                onClick={() => onNavigate('landing')}
                className={`py-2 px-3.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  currentPage === 'landing' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                About
              </button>

              <button
                onClick={() => onNavigate('login')}
                className="flex items-center space-x-1.5 py-2 px-4 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-all border border-slate-200 bg-white cursor-pointer shadow-xs"
              >
                <LogIn className="w-4 h-4 text-indigo-600" />
                <span>Login</span>
              </button>

              <button
                onClick={() => onNavigate('signup')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-xl text-sm font-medium shadow-md shadow-indigo-500/10 transition-all cursor-pointer"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

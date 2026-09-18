import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home as HomeIcon, 
  MapPin, 
  Calendar, 
  Info, 
  LayoutDashboard, 
  LogIn, 
  LogOut, 
  User, 
  Sun, 
  Moon, 
  Shield, 
  Wrench 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Sidebar() {
  const { user, isAuthenticated, isAdmin, isFaculty, isMaintenance, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
      isActive
        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-extrabold'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-100'
    }`;

  return (
    <aside className="hidden md:flex flex-col w-68 h-[94vh] my-[3vh] ml-[3vh] glass-sidebar text-slate-800 dark:text-slate-200 shrink-0 shadow-xl rounded-3xl z-10 transition-all duration-300">
      {/* Brand Header */}
      <div className="p-6 flex flex-col gap-4 border-b border-slate-200/80 dark:border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-slate-800/90 p-1 rounded-xl shadow-md border border-slate-200/60 dark:border-slate-700/50 flex items-center justify-center w-11 h-11 shrink-0">
            <img src="/logo.png" alt="Saffrony Logo" className="w-9 h-9 object-contain" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm tracking-tight leading-tight text-slate-900 dark:text-white">
              Saffrony Institute
            </h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
              Campus Navigator
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        <NavLink to="/" className={navLinkClass} end>
          <HomeIcon className="h-4.5 w-4.5" />
          Home
        </NavLink>

        <NavLink to="/map" className={navLinkClass}>
          <MapPin className="h-4.5 w-4.5" />
          Campus Map
        </NavLink>

        <NavLink to="/events" className={navLinkClass}>
          <Calendar className="h-4.5 w-4.5" />
          Events Locator
        </NavLink>

        <NavLink to="/about" className={navLinkClass}>
          <Info className="h-4.5 w-4.5" />
          About Campus
        </NavLink>

        {/* Role-Gated Links */}
        {(isAdmin || isFaculty) && (
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard className="h-4.5 w-4.5" />
            Room Management
          </NavLink>
        )}

        {(isAdmin || isMaintenance) && (
          <NavLink to="/maintenance" className={navLinkClass}>
            <Wrench className="h-4.5 w-4.5" />
            Maintenance Hub
          </NavLink>
        )}

        {isAdmin && (
          <NavLink to="/admin" className={navLinkClass}>
            <Shield className="h-4.5 w-4.5" />
            Admin Dashboard
          </NavLink>
        )}

        {!isAuthenticated && (
          <NavLink to="/login" className={navLinkClass}>
            <LogIn className="h-4.5 w-4.5" />
            Staff Access
          </NavLink>
        )}
      </nav>

      {/* Footer Controls */}
      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/60 space-y-3">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/50 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 transition-all cursor-pointer shadow-xs"
        >
          {isDarkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-600" />}
          <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        {/* User Badge & Logout */}
        {isAuthenticated && (
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60">
              <div className="p-1.5 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{user?.name || user?.email}</p>
                <p className="text-[10px] uppercase font-extrabold text-blue-600 dark:text-blue-400 tracking-wider">
                  {user?.role} Role
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Exit Access
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

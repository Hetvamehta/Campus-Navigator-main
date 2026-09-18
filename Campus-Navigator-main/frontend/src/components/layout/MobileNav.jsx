import React, { useState } from 'react';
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
  Wrench,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, isFaculty, isMaintenance, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const closeDrawer = () => setIsOpen(false);

  const drawerLinkClass = ({ isActive }) =>
    `w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
      isActive
        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-extrabold'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-100'
    }`;

  const bottomLinkClass = ({ isActive }) =>
    `flex flex-col items-center gap-1 text-[9px] font-bold uppercase tracking-wider transition-colors ${
      isActive ? 'text-blue-600 dark:text-blue-400 font-extrabold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
    }`;

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden bg-white/90 dark:bg-slate-900/95 backdrop-blur-md text-slate-900 dark:text-white p-4 sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/5 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="bg-white dark:bg-slate-800/90 p-1 rounded-xl shadow-md border border-slate-200/60 dark:border-slate-700/50 flex items-center justify-center w-8 h-8 shrink-0">
            <img src="/logo.png" alt="Saffrony Logo" className="w-6 h-6 object-contain" />
          </div>
          <div>
            <h2 className="font-extrabold text-xs tracking-tight text-slate-900 dark:text-white">
              Saffrony Institute
            </h2>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
              Campus Navigator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleDarkMode}
            aria-label="Toggle Theme"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 transition-all border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300"
          >
            {isDarkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-600" />}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 transition-all border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Slide-in Mobile Drawer Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div className="w-80 bg-white dark:bg-slate-900 text-slate-900 dark:text-white h-full p-6 flex flex-col shadow-2xl border-l border-slate-200 dark:border-white/10 overflow-y-auto">
            <div className="flex justify-between items-center pb-5 border-b border-slate-200 dark:border-white/5 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="bg-white dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/50 flex items-center justify-center w-9 h-9 shrink-0">
                  <img src="/logo.png" alt="Saffrony Logo" className="w-7 h-7 object-contain" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-white">Saffrony Nav</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Navigation Menu</p>
                </div>
              </div>
              <button
                onClick={closeDrawer}
                className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation Links in Drawer */}
            <nav className="flex-1 space-y-2">
              <NavLink to="/" onClick={closeDrawer} className={drawerLinkClass} end>
                <HomeIcon className="h-4 w-4" />
                Home
              </NavLink>

              <NavLink to="/map" onClick={closeDrawer} className={drawerLinkClass}>
                <MapPin className="h-4 w-4" />
                Campus Map
              </NavLink>

              <NavLink to="/events" onClick={closeDrawer} className={drawerLinkClass}>
                <Calendar className="h-4 w-4" />
                Events Locator
              </NavLink>

              <NavLink to="/about" onClick={closeDrawer} className={drawerLinkClass}>
                <Info className="h-4 w-4" />
                About Campus
              </NavLink>

              {(isAdmin || isFaculty) && (
                <NavLink to="/dashboard" onClick={closeDrawer} className={drawerLinkClass}>
                  <LayoutDashboard className="h-4 w-4" />
                  Room Management
                </NavLink>
              )}

              {(isAdmin || isMaintenance) && (
                <NavLink to="/maintenance" onClick={closeDrawer} className={drawerLinkClass}>
                  <Wrench className="h-4 w-4" />
                  Maintenance Hub
                </NavLink>
              )}

              {isAdmin && (
                <NavLink to="/admin" onClick={closeDrawer} className={drawerLinkClass}>
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </NavLink>
              )}

              {!isAuthenticated ? (
                <NavLink to="/login" onClick={closeDrawer} className={drawerLinkClass}>
                  <LogIn className="h-4 w-4" />
                  Staff Access
                </NavLink>
              ) : null}
            </nav>

            {/* User Details & Auth Actions in Drawer */}
            <div className="pt-6 border-t border-slate-200 dark:border-white/5 space-y-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                    <div className="p-2 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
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
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-rose-600 dark:text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 transition-all cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Exit Access
                  </button>
                </>
              ) : (
                <NavLink
                  to="/login"
                  onClick={closeDrawer}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/30"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In to Staff Portal
                </NavLink>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md text-slate-600 dark:text-white border-t border-slate-200/80 dark:border-white/5 py-2.5 px-4 shadow-2xl flex justify-around items-center z-30 transition-colors">
        <NavLink to="/" className={bottomLinkClass} end>
          <HomeIcon className="h-5 w-5" />
          <span>Home</span>
        </NavLink>

        <NavLink to="/map" className={bottomLinkClass}>
          <MapPin className="h-5 w-5" />
          <span>Map</span>
        </NavLink>

        <NavLink to="/events" className={bottomLinkClass}>
          <Calendar className="h-5 w-5" />
          <span>Events</span>
        </NavLink>

        <NavLink to="/about" className={bottomLinkClass}>
          <Info className="h-5 w-5" />
          <span>About</span>
        </NavLink>

        {isAuthenticated && (
          <NavLink
            to={isAdmin ? '/admin' : isMaintenance ? '/maintenance' : '/dashboard'}
            className={bottomLinkClass}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span>Portal</span>
          </NavLink>
        )}
      </nav>
    </>
  );
}

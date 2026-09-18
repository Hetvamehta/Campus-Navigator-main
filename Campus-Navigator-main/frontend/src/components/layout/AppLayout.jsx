import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-[#0f1420] text-slate-900 dark:text-slate-100 flex flex-col md:flex-row relative overflow-hidden font-sans selection:bg-blue-600 selection:text-white transition-colors duration-300">
      {/* Background Soft Glow Ambient Blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500/15 dark:bg-sky-500/10 rounded-full blur-[128px] pointer-events-none transition-colors duration-500" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-indigo-500/15 dark:bg-indigo-500/10 rounded-full blur-[128px] pointer-events-none transition-colors duration-500" />
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/10 rounded-full blur-[128px] pointer-events-none transition-colors duration-500" />

      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Top Header and Drawer */}
      <MobileNav />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto overflow-x-hidden pb-20 md:pb-6 z-10">
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6">
          <Outlet />

          {/* Persistent Footer */}
          <footer className="mt-16 pt-8 pb-10 border-t border-slate-300/60 dark:border-slate-800/80 text-center text-sm text-slate-500 dark:text-slate-400">
            <div className="flex justify-center items-center gap-6">
              <Link to="/privacy" className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors">
                Privacy Policy
              </Link>
              <span className="text-slate-400 dark:text-slate-700">•</span>
              <Link to="/terms" className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors">
                Terms & Conditions
              </Link>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-500">
              © {new Date().getFullYear()} Saffrony Institute Campus Navigator. All rights reserved.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}

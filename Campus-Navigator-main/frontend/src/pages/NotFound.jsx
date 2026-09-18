import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6 text-center animate-fadeIn">
      <div className="max-w-md w-full glass-card rounded-3xl p-8 border border-slate-200/60 dark:border-slate-800/80 shadow-2xl space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto">
          <Compass className="h-8 w-8 animate-spin" style={{ animationDuration: '8s' }} />
        </div>
        <div>
          <span className="text-[10px] uppercase font-black tracking-widest text-blue-500 block mb-1">
            404 Error
          </span>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Lost on Campus?
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            We couldn't find the classroom or page you're searching for. Check the URL or head back to the main lobby.
          </p>
        </div>

        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-600/20 cursor-pointer"
        >
          <Home className="h-4 w-4" />
          Return to Campus Home
        </button>
      </div>
    </div>
  );
}

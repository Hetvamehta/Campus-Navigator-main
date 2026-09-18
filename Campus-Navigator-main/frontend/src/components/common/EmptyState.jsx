import React from 'react';

export default function EmptyState({ icon: Icon, title, message }) {
  return (
    <div className="w-full flex flex-col items-center justify-center p-8 text-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm rounded-3xl border border-slate-200/50 dark:border-slate-800/80 animate-fadeIn col-span-full">
      {Icon && (
        <div className="bg-slate-100 dark:bg-slate-800/80 p-4 rounded-full mb-4 shadow-xs">
          <Icon className="h-8 w-8 text-slate-400 dark:text-slate-400" />
        </div>
      )}
      <h3 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 mb-1 tracking-tight">{title}</h3>
      <p className="text-xs font-bold text-slate-500 dark:text-slate-400 max-w-sm">{message}</p>
    </div>
  );
}

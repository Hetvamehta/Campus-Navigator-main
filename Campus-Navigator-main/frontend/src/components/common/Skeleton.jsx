import React from 'react';

export const SkeletonRoomCard = () => (
  <div className="glass-card rounded-3xl p-6 flex flex-col justify-between h-[200px] animate-pulse">
    <div className="flex justify-between items-start">
      <div className="w-10 h-10 rounded-2xl bg-slate-200 dark:bg-slate-800/80"></div>
      <div className="w-20 h-6 rounded-full bg-slate-200 dark:bg-slate-800/80"></div>
    </div>
    <div className="space-y-3 mt-auto">
      <div className="w-2/3 h-5 rounded-md bg-slate-200 dark:bg-slate-800/80"></div>
      <div className="w-1/2 h-4 rounded-md bg-slate-200 dark:bg-slate-800/80"></div>
    </div>
  </div>
);

export const SkeletonEventCard = () => (
  <div className="glass-card rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 animate-pulse">
    <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800/80 mb-4"></div>
    <div className="space-y-3">
      <div className="w-3/4 h-5 rounded-md bg-slate-200 dark:bg-slate-800/80"></div>
      <div className="w-1/2 h-4 rounded-md bg-slate-200 dark:bg-slate-800/80"></div>
      <div className="w-full h-10 rounded-xl bg-slate-200 dark:bg-slate-800/80 mt-4"></div>
    </div>
  </div>
);

export const SkeletonTableRow = () => (
  <tr className="border-b border-slate-100 dark:border-slate-800/80 animate-pulse">
    <td className="p-4"><div className="w-24 h-4 bg-slate-200 dark:bg-slate-800/80 rounded"></div></td>
    <td className="p-4"><div className="w-16 h-4 bg-slate-200 dark:bg-slate-800/80 rounded"></div></td>
    <td className="p-4"><div className="w-32 h-6 bg-slate-200 dark:bg-slate-800/80 rounded-full"></div></td>
    <td className="p-4"><div className="w-20 h-4 bg-slate-200 dark:bg-slate-800/80 rounded"></div></td>
    <td className="p-4"><div className="w-24 h-4 bg-slate-200 dark:bg-slate-800/80 rounded"></div></td>
    <td className="p-4"><div className="w-24 h-4 bg-slate-200 dark:bg-slate-800/80 rounded"></div></td>
    <td className="p-4"><div className="w-20 h-4 bg-slate-200 dark:bg-slate-800/80 rounded"></div></td>
    <td className="p-4"><div className="w-10 h-6 bg-slate-200 dark:bg-slate-800/80 rounded-full"></div></td>
  </tr>
);

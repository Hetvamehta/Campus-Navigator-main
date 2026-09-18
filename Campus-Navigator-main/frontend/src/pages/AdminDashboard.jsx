import React from 'react';
import { 
  Building2, 
  LayoutDashboard, 
  Users, 
  CheckCircle, 
  Wrench, 
  Calendar, 
  User, 
  MapPin 
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import EmptyState from '../components/common/EmptyState';

export default function AdminDashboard() {
  const { classrooms, events, issues, logs } = useCampus();

  const totalBuildings = new Set(classrooms.map(c => c.building)).size;
  const totalRooms = classrooms.length;
  const occupiedCount = classrooms.filter(c => c.status === 'Occupied' || c.status === 'Event').length;
  const availableCount = classrooms.filter(c => c.status === 'Available').length;
  const pendingMaintenanceCount = issues.filter(i => i.status === 'Pending Maintenance' || i.status === 'Open').length;
  const todayEventsCount = events.filter(e => e.date === new Date().toISOString().split('T')[0]).length || events.length;
  const activeFacultyCount = new Set(classrooms.filter(c => c.facultyName).map(c => c.facultyName)).size;
  const studentLogs = logs.filter(l => l.role === 'Student');
  const uniqueStudentsCount = new Set(studentLogs.map(l => l.email)).size;
  const repeatLoginsCount = studentLogs.length - uniqueStudentsCount;

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Admin Infrastructure Dashboard
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time overview of campus buildings, live occupancies, and authentication audit logs.
          </p>
        </div>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2.5 mb-2 text-slate-500 dark:text-slate-400">
            <MapPin className="h-4 w-4 text-blue-500" />
            <h4 className="text-[11px] font-bold uppercase tracking-wider">Total Buildings</h4>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{totalBuildings}</p>
        </div>
        
        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2.5 mb-2 text-slate-500 dark:text-slate-400">
            <LayoutDashboard className="h-4 w-4 text-indigo-500" />
            <h4 className="text-[11px] font-bold uppercase tracking-wider">Total Rooms</h4>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{totalRooms}</p>
        </div>

        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2.5 mb-2 text-slate-500 dark:text-slate-400">
            <Users className="h-4 w-4 text-orange-500" />
            <h4 className="text-[11px] font-bold uppercase tracking-wider">Occupied / Events</h4>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{occupiedCount}</p>
        </div>

        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2.5 mb-2 text-slate-500 dark:text-slate-400">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            <h4 className="text-[11px] font-bold uppercase tracking-wider">Available Rooms</h4>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{availableCount}</p>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Maintenance Pending</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Classroom repair tickets</p>
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{pendingMaintenanceCount}</p>
        </div>

        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Today's Events</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Scheduled sessions</p>
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{todayEventsCount}</p>
        </div>

        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Active Faculty</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Currently in-charge</p>
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{activeFacultyCount}</p>
        </div>

        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Unique Students</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Active user accounts</p>
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{uniqueStudentsCount}</p>
        </div>

        <div className="glass-card border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Repeated Logins</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Returning visits</p>
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{Math.max(0, repeatLoginsCount)}</p>
        </div>
      </div>
      
      {/* Auth Audit Logs Table */}
      <div className="mt-8 animate-fadeIn space-y-3">
        <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
          Authentication & Access Audit Logs
        </h3>
        <div className="glass-card rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="p-4 font-bold">Email</th>
                <th className="p-4 font-bold">Assigned Role</th>
                <th className="p-4 font-bold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="3" className="p-8">
                    <EmptyState icon={User} title="No Logs Found" message="There is no recent access log recorded." />
                  </td>
                </tr>
              ) : (
                logs.map((log, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 font-semibold text-slate-700 dark:text-slate-200">{log.email}</td>
                    <td className="p-4 text-slate-700 dark:text-slate-200">
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 rounded-md text-[10px] font-bold uppercase tracking-wider">
                        {log.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

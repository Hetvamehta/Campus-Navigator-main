import React, { useState } from 'react';
import { 
  Wrench, 
  RefreshCw, 
  Plus, 
  AlertCircle, 
  Clock, 
  CheckCircle, 
  Sliders, 
  Search, 
  Check 
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import LogDefectModal from '../components/modals/LogDefectModal';

export default function MaintenanceDashboard() {
  const { 
    classrooms, 
    issues, 
    refreshData, 
    updateEquipmentCondition, 
    resolveIssue, 
    updateIssueStatus,
    allCampusEquipment,
    notWorkingEquipment,
    serviceDueEquipment,
    operationalRate
  } = useCampus();

  const [maintTab, setMaintTab] = useState('attention'); // 'attention' | 'tickets' | 'inventory'
  const [maintSearchQuery, setMaintSearchQuery] = useState('');
  const [maintBuildingFilter, setMaintBuildingFilter] = useState('All');
  const [maintStatusFilter, setMaintStatusFilter] = useState('All');
  const [ticketStatusFilter, setTicketStatusFilter] = useState('All');
  const [isLogDefectModalOpen, setIsLogDefectModalOpen] = useState(false);

  const workingEquipment = allCampusEquipment.filter(e => e.status === 'Working');
  const attentionEquipment = allCampusEquipment.filter(e => e.status === 'Not Working' || e.status === 'Service Due');

  // Filtered attention equipment
  const filteredAttentionEquipment = attentionEquipment.filter(item => {
    const matchesSearch = 
      item.roomNumber.toLowerCase().includes(maintSearchQuery.toLowerCase()) ||
      item.equipmentName.toLowerCase().includes(maintSearchQuery.toLowerCase()) ||
      item.building.toLowerCase().includes(maintSearchQuery.toLowerCase());
    const matchesBuilding = maintBuildingFilter === 'All' || item.building === maintBuildingFilter;
    const matchesStatus = maintStatusFilter === 'All' || item.status === maintStatusFilter;
    return matchesSearch && matchesBuilding && matchesStatus;
  });

  // Filtered inventory
  const filteredInventory = allCampusEquipment.filter(item => {
    const matchesSearch = 
      item.roomNumber.toLowerCase().includes(maintSearchQuery.toLowerCase()) ||
      item.equipmentName.toLowerCase().includes(maintSearchQuery.toLowerCase()) ||
      item.building.toLowerCase().includes(maintSearchQuery.toLowerCase());
    const matchesBuilding = maintBuildingFilter === 'All' || item.building === maintBuildingFilter;
    const matchesStatus = maintStatusFilter === 'All' || item.status === maintStatusFilter;
    return matchesSearch && matchesBuilding && matchesStatus;
  });

  // Filtered tickets
  const filteredTickets = issues.filter(issue => {
    const matchesSearch = 
      (issue.roomNumber && issue.roomNumber.toLowerCase().includes(maintSearchQuery.toLowerCase())) ||
      (issue.equipment && issue.equipment.toLowerCase().includes(maintSearchQuery.toLowerCase())) ||
      (issue.description && issue.description.toLowerCase().includes(maintSearchQuery.toLowerCase()));
    const matchesBuilding = maintBuildingFilter === 'All' || issue.building === maintBuildingFilter;
    const matchesTicketStatus = ticketStatusFilter === 'All' || issue.status === ticketStatusFilter;
    return matchesSearch && matchesBuilding && matchesTicketStatus;
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/80 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 mb-2">
            <Wrench className="h-3.5 w-3.5" />
            Campus Maintenance & Facilities
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Maintenance & Equipment Operations
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Live equipment condition scanner, defect resolution, and repair work orders across campus blocks.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => refreshData()}
            className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 transition-all cursor-pointer"
            title="Refresh equipment data"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Status
          </button>
          <button
            onClick={() => setIsLogDefectModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Log Equipment Defect
          </button>
        </div>
      </div>

      {/* KPI Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Faulty / Broken */}
        <div className="glass-card rounded-2xl p-5 border border-rose-200/50 dark:border-rose-900/30 bg-rose-50/20 dark:bg-rose-950/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Faulty Units
            </span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-rose-600 dark:text-rose-400">
            {notWorkingEquipment.length}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Marked Not Working</p>
        </div>

        {/* Service Due */}
        <div className="glass-card rounded-2xl p-5 border border-amber-200/50 dark:border-amber-900/30 bg-amber-50/20 dark:bg-amber-950/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Service Due
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Wrench className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-amber-600 dark:text-amber-400">
            {serviceDueEquipment.length}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Preventive maintenance</p>
        </div>

        {/* Pending Tickets */}
        <div className="glass-card rounded-2xl p-5 border border-sky-200/50 dark:border-sky-900/30 bg-sky-50/20 dark:bg-sky-950/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Active Tickets
            </span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-sky-600 dark:text-sky-400">
            {issues.filter(i => i.status === 'Open' || i.status === 'Pending Maintenance').length}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Reported by users</p>
        </div>

        {/* Fleet Health */}
        <div className="glass-card rounded-2xl p-5 border border-emerald-200/50 dark:border-emerald-900/30 bg-emerald-50/20 dark:bg-emerald-950/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Fleet Health
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {operationalRate}%
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            {workingEquipment.length} of {allCampusEquipment.length} units functional
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-100/70 dark:bg-slate-900/60 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setMaintTab('attention')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              maintTab === 'attention'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-slate-800/60'
            }`}
          >
            <AlertCircle className="h-4 w-4" />
            Defects & Service Due
            {attentionEquipment.length > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                maintTab === 'attention' ? 'bg-white/20 text-white' : 'bg-rose-500/10 text-rose-500 dark:text-rose-400'
              }`}>
                {attentionEquipment.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setMaintTab('tickets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              maintTab === 'tickets'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-slate-800/60'
            }`}
          >
            <Clock className="h-4 w-4" />
            Reported Tickets
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
              maintTab === 'tickets' ? 'bg-white/20 text-white' : 'bg-blue-500/10 text-blue-500 dark:text-blue-400'
            }`}>
              {issues.length}
            </span>
          </button>

          <button
            onClick={() => setMaintTab('inventory')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              maintTab === 'inventory'
                ? 'bg-slate-800 dark:bg-slate-700 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-slate-800/60'
            }`}
          >
            <Sliders className="h-4 w-4" />
            Full Inventory ({allCampusEquipment.length})
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search room (e.g. 101, B214) or equipment (e.g. AC, Projector)..."
            value={maintSearchQuery}
            onChange={(e) => setMaintSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-white/60 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 px-2">Building:</span>
            {['All', 'Block 1', 'Block 2'].map(b => (
              <button
                key={b}
                onClick={() => setMaintBuildingFilter(b)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  maintBuildingFilter === b
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          {maintTab !== 'tickets' && (
            <div className="flex items-center gap-1 bg-white/60 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 px-2">Status:</span>
              {['All', 'Not Working', 'Service Due'].map(s => (
                <button
                  key={s}
                  onClick={() => setMaintStatusFilter(s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    maintStatusFilter === s
                      ? 'bg-slate-800 dark:bg-slate-700 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {maintTab === 'tickets' && (
            <div className="flex items-center gap-1 bg-white/60 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 px-2">Ticket:</span>
              {['All', 'Open', 'Pending Maintenance', 'Resolved'].map(ts => (
                <button
                  key={ts}
                  onClick={() => setTicketStatusFilter(ts)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    ticketStatusFilter === ts
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {ts}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: Equipment Needing Attention */}
      {maintTab === 'attention' && (
        <div className="space-y-4">
          {filteredAttentionEquipment.length === 0 ? (
            <div className="glass-card rounded-3xl p-10 text-center space-y-4 border border-slate-200/80 dark:border-slate-800/80">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">All Campus Equipment Operational</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  No equipment currently marked as "Not Working" or "Service Due" matching your filters.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAttentionEquipment.map((item) => (
                <div
                  key={item.key}
                  className="glass-card rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                          Room {item.roomNumber}
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {item.building} • {item.floor}
                        </span>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                        item.status === 'Not Working'
                          ? 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'Not Working' ? 'bg-rose-500 animate-ping' : 'bg-amber-500'}`} />
                        {item.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <span className="text-lg">{item.icon || '🔧'}</span>
                        {item.equipmentName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Department: <span className="font-semibold text-slate-700 dark:text-slate-300">{item.department || 'General'}</span>
                        {item.facultyName && <span> • In-charge: {item.facultyName}</span>}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                    <button
                      onClick={() => updateEquipmentCondition(item.roomId, item.equipmentName, 'Working')}
                      className="flex-1 px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark as Repaired (Working)
                    </button>
                    
                    {item.status === 'Not Working' ? (
                      <button
                        onClick={() => updateEquipmentCondition(item.roomId, item.equipmentName, 'Service Due')}
                        className="px-3 py-2 rounded-xl text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all cursor-pointer"
                      >
                        Move to Service Due
                      </button>
                    ) : (
                      <button
                        onClick={() => updateEquipmentCondition(item.roomId, item.equipmentName, 'Not Working')}
                        className="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all cursor-pointer"
                      >
                        Mark as Not Working
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Reported Tickets */}
      {maintTab === 'tickets' && (
        <div className="space-y-4">
          {filteredTickets.length === 0 ? (
            <div className="glass-card rounded-3xl p-10 text-center space-y-2 border border-slate-200/80 dark:border-slate-800/80">
              <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No Tickets Found</h3>
              <p className="text-xs text-slate-400">There are no reported tickets matching your filter criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {filteredTickets.map(issue => (
                <div
                  key={issue.id}
                  className="glass-card rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        issue.status === 'Resolved'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      }`}>
                        {issue.status}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {issue.reportedAt || (issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 'Today')}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                      Room {issue.roomNumber} • {issue.equipment}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {issue.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {issue.status !== 'Resolved' ? (
                      <button
                        onClick={() => resolveIssue(issue.id)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                        Mark as Resolved
                      </button>
                    ) : (
                      <button
                        onClick={() => updateIssueStatus && updateIssueStatus(issue.id, 'Pending Maintenance')}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        Re-open Ticket
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Full Equipment Directory */}
      {maintTab === 'inventory' && (
        <div className="glass-card rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px] text-xs">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="p-3.5">Room</th>
                  <th className="p-3.5">Building & Floor</th>
                  <th className="p-3.5">Equipment</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Quick Set Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredInventory.slice(0, 100).map((item) => (
                  <tr key={item.key} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="p-3.5 font-extrabold text-slate-800 dark:text-slate-100">
                      Room {item.roomNumber}
                    </td>
                    <td className="p-3.5 text-slate-500 dark:text-slate-400">
                      {item.building} • {item.floor}
                    </td>
                    <td className="p-3.5 font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <span>{item.icon || '🔧'}</span>
                      {item.equipmentName}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'Working'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : item.status === 'Not Working'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1.5">
                      {item.status !== 'Working' && (
                        <button
                          onClick={() => updateEquipmentCondition(item.roomId, item.equipmentName, 'Working')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold cursor-pointer"
                        >
                          Set Working
                        </button>
                      )}
                      {item.status !== 'Service Due' && (
                        <button
                          onClick={() => updateEquipmentCondition(item.roomId, item.equipmentName, 'Service Due')}
                          className="px-2.5 py-1 rounded-lg bg-amber-600/10 hover:bg-amber-600/20 text-amber-600 dark:text-amber-400 text-[11px] font-bold cursor-pointer"
                        >
                          Set Service Due
                        </button>
                      )}
                      {item.status !== 'Not Working' && (
                        <button
                          onClick={() => updateEquipmentCondition(item.roomId, item.equipmentName, 'Not Working')}
                          className="px-2.5 py-1 rounded-lg bg-rose-600/10 hover:bg-rose-600/20 text-rose-600 dark:text-rose-400 text-[11px] font-bold cursor-pointer"
                        >
                          Set Not Working
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log Equipment Defect Modal */}
      <LogDefectModal
        isOpen={isLogDefectModalOpen}
        onClose={() => setIsLogDefectModalOpen(false)}
      />
    </div>
  );
}

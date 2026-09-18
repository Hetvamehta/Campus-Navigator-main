import React, { useState } from 'react';
import { Search, LayoutDashboard } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import EditRoomModal from '../components/modals/EditRoomModal';
import { SkeletonTableRow } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

export default function FacultyDashboard() {
  const { classrooms, loading } = useCampus();

  const [filterStatus, setFilterStatus] = useState('All');
  const [filterBuilding, setFilterBuilding] = useState('All');
  const [filterFloor, setFilterFloor] = useState('All');
  const [editingRoom, setEditingRoom] = useState(null);

  const filteredClassrooms = classrooms.filter(room => {
    const matchesStatus = filterStatus === 'All' || room.status === filterStatus;
    const matchesBuilding = filterBuilding === 'All' || room.building === filterBuilding;
    const matchesFloor = filterFloor === 'All' || room.floor === filterFloor;
    return matchesStatus && matchesBuilding && matchesFloor;
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Faculty & Room Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage live room vacancy statuses, lecture timings, and inspect equipment status.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Filters Panel */}
        <div className="bg-white/70 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-xs flex flex-wrap gap-4 md:gap-6 items-center">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
            Filters:
          </span>
          
          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-300 font-bold">Vacancy:</span>
            <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
              {['All', 'Available', 'Occupied', 'Event'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filterStatus === status 
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs border border-slate-200 dark:border-slate-600' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Building Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-300 font-bold">Building:</span>
            <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
              {['All', 'Block 1', 'Block 2'].map(building => (
                <button
                  key={building}
                  onClick={() => setFilterBuilding(building)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filterBuilding === building 
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs border border-slate-200 dark:border-slate-600' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {building}
                </button>
              ))}
            </div>
          </div>

          {/* Floor Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-300 font-bold">Floor:</span>
            <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
              {['All', 'Ground Floor', 'First Floor', 'Second Floor'].map(floor => (
                <button
                  key={floor}
                  onClick={() => setFilterFloor(floor)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filterFloor === floor 
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs border border-slate-200 dark:border-slate-600' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {floor.replace(' Floor', '')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Classroom List Table */}
        <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700/60 shadow-xs overflow-hidden animate-scaleUp">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-900/40 flex justify-between items-center">
            <h3 className="font-extrabold text-slate-800 dark:text-white text-sm uppercase tracking-wider">
              Classroom Listings
            </h3>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
              {filteredClassrooms.length} Rooms Filtered
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-fixed min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 text-[10px] uppercase font-extrabold text-slate-400 tracking-wider border-b border-slate-150 dark:border-slate-700/40">
                  <th className="px-5 py-4 w-[16%]">Room</th>
                  <th className="px-5 py-4 w-[12%]">Building</th>
                  <th className="px-5 py-4 w-[12%]">Floor</th>
                  <th className="px-5 py-4 w-[14%]">Status</th>
                  <th className="px-5 py-4 w-[12%]">Group</th>
                  <th className="px-5 py-4 w-[20%]">Current Activity</th>
                  <th className="px-5 py-4 w-[12%]">Faculty</th>
                  <th className="px-5 py-4 text-center w-[12%]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs font-bold text-slate-650 dark:text-slate-200">
                {loading ? (
                  <>
                    <SkeletonTableRow />
                    <SkeletonTableRow />
                    <SkeletonTableRow />
                    <SkeletonTableRow />
                    <SkeletonTableRow />
                  </>
                ) : filteredClassrooms.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-8">
                      <EmptyState icon={Search} title="No Classrooms Found" message="Try adjusting your filter selection." />
                    </td>
                  </tr>
                ) : (
                  filteredClassrooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-all">
                      <td className="px-5 py-3.5 font-extrabold text-slate-800 dark:text-white">
                        <div className="truncate max-w-[120px]" title={room.roomNumber}>{room.roomNumber}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-300">
                        <div className="truncate max-w-[80px]" title={room.building}>{room.building}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-300">
                        <div className="truncate max-w-[80px]">{room.floor.replace(' Floor', '')}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          room.status === 'Event' 
                            ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800' 
                            : room.status === 'Available'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            room.status === 'Event' ? 'bg-blue-500' : room.status === 'Available' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`} />
                          {room.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        <div className="truncate max-w-[100px]">
                          {(room.status === 'Occupied' || room.status === 'Event') ? `${room.studentType} (${room.semester})` : '-'}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-800 dark:text-white">
                        <div className="truncate max-w-[160px]" title={room.currentActivity}>{room.currentActivity}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-300">
                        <div className="truncate max-w-[80px]" title={room.facultyName}>{room.facultyName || '-'}</div>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button 
                          onClick={() => setEditingRoom(room)}
                          className="px-3.5 py-1.5 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-600 hover:text-white border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Room Modal */}
      <EditRoomModal
        isOpen={!!editingRoom}
        onClose={() => setEditingRoom(null)}
        room={editingRoom}
      />
    </div>
  );
}

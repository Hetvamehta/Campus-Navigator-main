import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  ArrowLeft, 
  Users, 
  Layers, 
  Clock, 
  BookOpen, 
  User, 
  Calendar, 
  CheckCircle, 
  AlertCircle,
  AlertTriangle
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { useAuth } from '../context/AuthContext';
import BookingModal from '../components/modals/BookingModal';
import ReportIssueModal from '../components/modals/ReportIssueModal';
import EmptyState from '../components/common/EmptyState';

export default function ClassroomDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { classrooms, events, updateRoomStatus } = useCampus();
  const { isAuthenticated, isAdmin, isFaculty } = useAuth();

  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const room = classrooms.find(c => c.id === id);

  if (!room) {
    return (
      <div className="p-8 text-center space-y-4">
        <EmptyState 
          icon={Building2} 
          title="Room Not Found" 
          message={`The room with ID "${id}" could not be located in our campus directory.`} 
        />
        <button
          onClick={() => navigate('/map')}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider"
        >
          Return to Campus Map
        </button>
      </div>
    );
  }

  // Find next event in this room
  const nextEvent = events.find(e => e.room === room.id || e.room === room.roomNumber);

  const handleCancelBooking = async () => {
    if (window.confirm(`Are you sure you want to release and cancel booking for Room ${room.roomNumber}?`)) {
      await updateRoomStatus(room.id, {
        status: 'Available',
        currentActivity: 'No Class',
        facultyName: '',
        endTime: '',
        lastUpdated: 'Just now'
      });
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(`/map?building=${encodeURIComponent(room.building)}&floor=${encodeURIComponent(room.floor)}`)}
            className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-slate-600 dark:text-slate-200 cursor-pointer shadow-xs"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Classroom Details</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Real-time status, specifications, and hardware</p>
          </div>
        </div>

        {/* Report Issue button */}
        <button
          onClick={() => setIsReportOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all cursor-pointer"
        >
          <AlertTriangle className="h-4 w-4" />
          Report Issue
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Room Card */}
        <div className="md:col-span-2 glass-card rounded-3xl p-6 md:p-8 space-y-8">
          
          {/* Room Header */}
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1">
                <Building2 className="h-3.5 w-3.5" />
                {room.building} • {room.floor}
              </div>
              <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                Room {room.roomNumber}
              </h3>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                {room.department || 'Department of Technology'}
              </p>
            </div>

            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold ${
              room.status === 'Event'
                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 shadow-xs'
                : room.status === 'Available' 
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-xs' 
                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 shadow-xs'
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                room.status === 'Event' ? 'bg-blue-500' : room.status === 'Available' ? 'bg-emerald-500' : 'bg-rose-500'
              }`} />
              {room.status}
            </span>
          </div>

          {/* Specifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-slate-50/70 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800/60 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                <Users className="h-3.5 w-3.5" /> Capacity
              </div>
              <div className="font-extrabold text-slate-800 dark:text-white text-lg">
                {room.capacity || '60 Students'}
              </div>
            </div>

            <div className="bg-slate-50/70 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800/60 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                <Layers className="h-3.5 w-3.5" /> Floor
              </div>
              <div className="font-extrabold text-slate-800 dark:text-white text-lg">
                {room.floor}
              </div>
            </div>

            <div className="bg-slate-50/70 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800/60 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                <Clock className="h-3.5 w-3.5" /> Last Updated
              </div>
              <div className="font-extrabold text-slate-800 dark:text-white text-lg">
                {room.lastUpdated || 'Just now'}
              </div>
            </div>

            <div className="bg-indigo-50/70 dark:bg-indigo-950/30 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 flex flex-col justify-center sm:col-span-2 lg:col-span-3">
              <div className="flex items-center gap-2 text-[10px] font-extrabold text-indigo-400 uppercase tracking-wider mb-1">
                <BookOpen className="h-3.5 w-3.5" /> Current Subject / Session
              </div>
              <div className="font-extrabold text-indigo-900 dark:text-indigo-200 text-xl">
                {room.currentActivity || 'No Active Session'}
              </div>
              {room.facultyName && (
                <div className="flex items-center gap-2 mt-2 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  <User className="h-4 w-4" /> {room.facultyName}
                </div>
              )}
            </div>
          </div>

          {/* Equipment Status */}
          <div className="pt-4">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider mb-4">
              Installed Equipment
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {(room.equipment || []).map((eq, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-white dark:bg-slate-800/90 p-3 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs">
                  <div className={`p-2 rounded-lg ${
                    eq.status === 'Working' 
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                  }`}>
                    {eq.status === 'Working' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-white">{eq.name}</div>
                    <div className={`text-[10px] font-bold uppercase tracking-wider ${
                      eq.status === 'Working' ? 'text-emerald-500' : 'text-rose-500'
                    }`}>
                      {eq.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Next Class / Reservation Sidebar */}
        <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 border border-white/10 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
                <Calendar className="h-5 w-5 text-blue-300" />
              </div>
              <h3 className="font-extrabold text-lg tracking-tight">Next Class / Event</h3>
            </div>
            
            {nextEvent ? (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
                <div>
                  <span className="text-blue-300 text-xs font-bold uppercase tracking-wider">Upcoming Scheduled</span>
                  <h4 className="font-extrabold text-xl mt-1 leading-tight">{nextEvent.title}</h4>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-slate-300 text-sm font-medium">
                    <Clock className="h-4 w-4 text-blue-400" />
                    {nextEvent.date} at {nextEvent.time}
                  </div>
                  {nextEvent.facultyName && (
                    <div className="flex items-center gap-3 text-slate-300 text-sm font-medium">
                      <User className="h-4 w-4 text-purple-400" />
                      {nextEvent.facultyName}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                <Calendar className="h-8 w-8 text-slate-500 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-400">No upcoming classes scheduled today.</p>
              </div>
            )}
          </div>
          
          <div className="mt-8 space-y-3">
            {(isAdmin || isFaculty) ? (
              <>
                <button 
                  onClick={() => setIsBookingOpen(true)} 
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-lg shadow-blue-900/30 cursor-pointer"
                >
                  Book this Room
                </button>

                {(room.status === 'Occupied' || room.status === 'Event') && (
                  <button 
                    onClick={handleCancelBooking}
                    className="w-full py-3.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-lg shadow-rose-900/30 cursor-pointer"
                  >
                    Release / Cancel Booking
                  </button>
                )}
              </>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className="w-full py-3.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors border border-white/10"
              >
                Log In as Faculty to Book
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal 
        isOpen={isBookingOpen} 
        onClose={() => setIsBookingOpen(false)} 
        room={room} 
      />

      {/* Report Issue Modal */}
      <ReportIssueModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        room={room}
      />
    </div>
  );
}

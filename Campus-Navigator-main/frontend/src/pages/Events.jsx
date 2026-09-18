import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Building2 } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { SkeletonEventCard } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

export default function Events() {
  const { events, loading } = useCampus();
  const navigate = useNavigate();

  const handleLocateOnMap = (event) => {
    navigate(`/map?room=${event.room}&building=${encodeURIComponent(event.building || '')}`);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
          Campus Events Locator
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Discover upcoming seminars, workshops, and student activities scheduled across campus classrooms.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <>
            <SkeletonEventCard />
            <SkeletonEventCard />
            <SkeletonEventCard />
            <SkeletonEventCard />
          </>
        ) : events.length === 0 ? (
          <div className="col-span-2">
            <EmptyState 
              icon={Calendar} 
              title="No Events Found" 
              message="Check back later for newly scheduled seminars and campus workshops." 
            />
          </div>
        ) : (
          events.map((event) => (
            <div 
              key={event.id} 
              className="glass-card glass-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-extrabold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/40 border border-blue-200/50 dark:border-blue-700/50 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                    {event.organizer || 'Campus Event'}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-400 font-bold uppercase tracking-wide">
                    {event.date}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-lg text-slate-800 dark:text-white group-hover:text-blue-500 transition-colors tracking-tight">
                  {event.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                  {event.description}
                </p>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>{event.time} {event.duration ? `(${event.duration})` : ''}</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-end">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    <span className="truncate">
                      {event.building} • Room {String(event.room).replace('B1-', '').replace('B2-', '')}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={() => handleLocateOnMap(event)}
                  className="w-full text-center py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md"
                >
                  Open on Campus Map
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

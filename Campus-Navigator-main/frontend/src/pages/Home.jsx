import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Search, 
  Clock, 
  MapPin, 
  Calendar, 
  Sliders, 
  Building2, 
  ArrowRight, 
  ChevronRight 
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/common/EmptyState';
import { SkeletonEventCard } from '../components/common/Skeleton';

export default function Home() {
  const { classrooms, events, loading } = useCampus();
  const { isAuthenticated, isFaculty, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  // Live timer tick
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute counters
  const availableRoomsCount = classrooms.filter(c => c.status === 'Available').length;
  const occupiedRoomsCount = classrooms.filter(c => c.status === 'Occupied').length;
  const eventRoomsCount = classrooms.filter(c => c.status === 'Event').length + events.length;

  // Spotlight search results
  const globalSearchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();

    const matchedRooms = classrooms
      .filter(c => 
        (c.roomNumber && c.roomNumber.toLowerCase().includes(q)) ||
        (c.building && c.building.toLowerCase().includes(q)) ||
        (c.department && c.department.toLowerCase().includes(q)) ||
        (c.facultyName && c.facultyName.toLowerCase().includes(q)) ||
        (c.currentActivity && c.currentActivity.toLowerCase().includes(q))
      )
      .slice(0, 5)
      .map(r => ({ type: 'room', data: r }));

    const matchedEvents = events
      .filter(e => 
        (e.title && e.title.toLowerCase().includes(q)) ||
        (e.building && e.building.toLowerCase().includes(q)) ||
        (e.organizer && e.organizer.toLowerCase().includes(q)) ||
        (e.room && e.room.toLowerCase().includes(q))
      )
      .slice(0, 5)
      .map(e => ({ type: 'event', data: e }));

    return [...matchedRooms, ...matchedEvents];
  }, [searchQuery, classrooms, events]);

  const handleSearchSelect = (id, type) => {
    setSearchQuery('');
    if (type === 'room') {
      navigate(`/room/${id}`);
    } else {
      navigate('/events');
    }
  };

  const handleLocateOnMap = (event) => {
    navigate(`/map?room=${event.room}&building=${encodeURIComponent(event.building || '')}`);
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Premium Hero Section */}
      <div className="relative rounded-3xl p-6 md:p-8 border border-slate-200/20 shadow-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider text-blue-300 bg-blue-500/10 border border-blue-400/20">
            <Sparkles className="h-3 w-3" />
            Saffrony Institute of Technology
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white via-slate-100 to-slate-200 bg-clip-text text-transparent">
            Find Vacant Classrooms Instantly.
          </h1>
          
          <p className="text-xs md:text-sm text-slate-300 font-medium leading-relaxed max-w-xl">
            Providing real-time room availability status, schedule details, upcoming seminars, and interactive directions for Saffrony campus.
          </p>

          {/* Simplified operational schedule: only Operational Days and Timings */}
          <div className="flex gap-4 items-center bg-white/5 border border-white/10 rounded-xl p-3 max-w-md backdrop-blur-sm mt-4">
            <div className="flex flex-col border-r border-white/10 pr-4">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Operational Days</span>
              <span className="text-sm text-white font-extrabold">Monday - Saturday</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">College Timings</span>
              <span className="text-sm text-white font-extrabold">8:30 AM - 3:00 PM</span>
            </div>
          </div>

          {/* Spotlight Search Bar */}
          <div className="relative max-w-md pt-2">
            <div className="bg-white/10 hover:bg-white/15 rounded-xl p-1 shadow-2xl flex items-center border border-white/10 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-300 backdrop-blur-md">
              <Search className="h-4.5 w-4.5 text-slate-400 ml-3.5 shrink-0" />
              <input 
                type="text" 
                placeholder="Search everything (e.g. Faculty, Lab, Event, Building)..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 text-white bg-transparent outline-none font-medium placeholder-slate-400 text-sm"
              />
            </div>

            {/* Spotlight Dropdown Results */}
            {searchQuery.trim() !== '' && (
              <div className="absolute z-30 left-0 right-0 mt-3 bg-white dark:bg-slate-800/95 rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-700/60 divide-y divide-slate-100 dark:divide-slate-700/60 overflow-hidden max-w-lg max-h-60 overflow-y-auto animate-scaleUp">
                {globalSearchResults.length === 0 ? (
                  <div className="p-4 text-center">
                    <EmptyState icon={Search} title="No Results" message="No matching rooms, events, or faculties." />
                  </div>
                ) : (
                  globalSearchResults.map((result) => {
                    if (result.type === 'room') {
                      const room = result.data;
                      return (
                        <button
                          key={`room-${room.id}`}
                          onClick={() => handleSearchSelect(room.id, 'room')}
                          className="w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between transition-all cursor-pointer"
                        >
                          <div>
                            <div className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-blue-500" /> Room {room.roomNumber}
                            </div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">
                              {room.building} • {room.department || 'General'} {room.facultyName && `• ${room.facultyName}`}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`inline-block w-2 h-2 rounded-full ${
                              room.status === 'Event' ? 'bg-blue-500' : room.status === 'Available' ? 'bg-green-500' : 'bg-red-500'
                            }`} />
                            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-200">
                              {room.status}
                            </span>
                          </div>
                        </button>
                      );
                    } else {
                      const event = result.data;
                      return (
                        <button
                          key={`event-${event.id}`}
                          onClick={() => handleSearchSelect(event.id, 'event')}
                          className="w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between transition-all cursor-pointer"
                        >
                          <div>
                            <div className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-purple-500" /> {event.title}
                            </div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">
                              {event.building} • Room {event.room} • {event.date}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-purple-500 bg-purple-50 dark:bg-purple-900/30 px-2 py-0.5 rounded-md">
                              Event
                            </span>
                          </div>
                        </button>
                      );
                    }
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dynamic Counters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Live Clock Card */}
        <div className="glass-card rounded-3xl p-6 flex items-center gap-4 relative overflow-hidden">
          <div className="bg-slate-100 dark:bg-slate-800 p-3.5 rounded-2xl text-slate-700 dark:text-slate-200 shadow-inner">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Live Campus Clock</span>
            <h3 className="text-lg font-extrabold text-slate-800 dark:text-white tracking-tight">{currentTime}</h3>
          </div>
        </div>

        {/* Available Card */}
        <div className="glass-card rounded-3xl p-6 flex items-center gap-4 relative overflow-hidden">
          <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3.5 rounded-2xl text-emerald-600 dark:text-emerald-400 shadow-inner">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Available Rooms</span>
            <h3 className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">{availableRoomsCount}</h3>
          </div>
        </div>

        {/* Occupied Card */}
        <div className="glass-card rounded-3xl p-6 flex items-center gap-4 relative overflow-hidden">
          <div className="bg-rose-50 dark:bg-rose-950/40 p-3.5 rounded-2xl text-rose-650 dark:text-rose-400 shadow-inner">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
            </span>
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Occupied Rooms</span>
            <h3 className="text-xl font-extrabold text-rose-600 dark:text-rose-400 tracking-tight">{occupiedRoomsCount}</h3>
          </div>
        </div>

        {/* Events Card */}
        <div className="glass-card rounded-3xl p-6 flex items-center gap-4 relative overflow-hidden">
          <div className="bg-blue-50 dark:bg-blue-950/40 p-3.5 rounded-2xl text-blue-600 dark:text-blue-400 shadow-inner">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500" />
            </span>
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Campus Events</span>
            <h3 className="text-xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tight">{eventRoomsCount}</h3>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div 
          onClick={() => navigate('/map')}
          className="glass-card glass-card-hover rounded-3xl p-7 cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="bg-gradient-to-tr from-blue-50 to-blue-100 dark:from-blue-950/60 dark:to-blue-900/60 text-blue-600 dark:text-blue-300 p-4 rounded-2xl w-fit mb-5 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
              <MapPin className="h-6 w-6" />
            </div>
            <h3 className="font-extrabold text-lg mb-2 text-slate-800 dark:text-white tracking-tight">Interactive Map</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
              Browse college buildings, floors, and rooms visually with real-time 3D models to pinpoint locations.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 pt-5 mt-auto group-hover:text-blue-700">
            Open Map Explorer
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-all" />
          </div>
        </div>

        <div 
          onClick={() => navigate('/events')}
          className="glass-card glass-card-hover rounded-3xl p-7 cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="bg-gradient-to-tr from-emerald-50 to-emerald-100 dark:from-emerald-950/60 dark:to-emerald-900/60 text-emerald-600 dark:text-emerald-300 p-4 rounded-2xl w-fit mb-5 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
              <Calendar className="h-6 w-6" />
            </div>
            <h3 className="font-extrabold text-lg mb-2 text-slate-800 dark:text-white tracking-tight">Events Locator</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
              Check out workshops, seminars, hackathons, and locate scheduled venues across the campus.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-5 mt-auto group-hover:text-emerald-700">
            View Campus Events
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-all" />
          </div>
        </div>

        <div 
          onClick={() => navigate(isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/login')}
          className="glass-card glass-card-hover rounded-3xl p-7 cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="bg-gradient-to-tr from-indigo-50 to-indigo-100 dark:from-indigo-950/60 dark:to-indigo-900/60 text-indigo-600 dark:text-indigo-400 p-4 rounded-2xl w-fit mb-5 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
              <Sliders className="h-6 w-6" />
            </div>
            <h3 className="font-extrabold text-lg mb-2 text-slate-800 dark:text-white tracking-tight">Room Management</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
              Access control for lecturers to update classroom vacancy status, ongoing lectures, and end times.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 pt-5 mt-auto group-hover:text-indigo-700">
            Manage Classrooms
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </div>

      {/* Featured Events & Live Classroom Feed */}
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">Happening on Campus</h2>
          <button 
            onClick={() => navigate('/events')} 
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 transition-all flex items-center gap-1 cursor-pointer"
          >
            View All Events
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <>
              <SkeletonEventCard />
              <SkeletonEventCard />
            </>
          ) : events.length === 0 ? (
            <div className="col-span-2">
              <EmptyState icon={Calendar} title="No Events Today" message="Enjoy your peaceful day on campus!" />
            </div>
          ) : (
            events.slice(0, 2).map((event) => (
              <div key={event.id} className="glass-card glass-card-hover rounded-3xl p-6 flex justify-between items-start gap-4">
                <div className="space-y-3">
                  <span className="inline-block text-[9px] uppercase font-extrabold tracking-wider text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border border-blue-200/50 dark:border-blue-700/50 px-2.5 py-1 rounded-lg">
                    {event.organizer || 'Campus Event'}
                  </span>
                  <h4 className="font-extrabold text-slate-800 dark:text-white text-base leading-snug tracking-tight">
                    {event.title}
                  </h4>
                  <p className="text-xs text-slate-400 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {event.description}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold">
                    <span className="flex items-center gap-1 text-slate-400 dark:text-slate-300">
                      <Clock className="h-3.5 w-3.5 shrink-0" /> {event.time}
                    </span>
                    <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                      <Building2 className="h-3.5 w-3.5 shrink-0" /> {event.building} • Room {String(event.room).replace('B1-', '').replace('B2-', '')}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => handleLocateOnMap(event)}
                  className="shrink-0 text-xs font-bold px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all cursor-pointer shadow-md"
                >
                  Locate
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

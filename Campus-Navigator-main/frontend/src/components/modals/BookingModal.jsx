import React, { useState } from 'react';
import { X, Calendar, Clock, BookOpen, User } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { useAuth } from '../../context/AuthContext';

export default function BookingModal({ isOpen, onClose, room }) {
  const { createEvent, updateRoomStatus } = useCampus();
  const { user } = useAuth();
  
  const [bookingForm, setBookingForm] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    facultyName: user?.name || ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !room) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookingForm.title.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      // 1. Create event
      const newEventData = {
        title: bookingForm.title,
        room: room.id,
        building: room.building,
        floor: room.floor,
        time: bookingForm.time,
        date: bookingForm.date,
        faculty: bookingForm.facultyName || 'Staff Member',
        description: `Room booked by ${bookingForm.facultyName || 'Faculty'}`
      };

      await createEvent(newEventData);

      // 2. If booking date is today, immediately mark room as Occupied / Event
      const todayStr = new Date().toISOString().split('T')[0];
      if (bookingForm.date === todayStr) {
        await updateRoomStatus(room.id, {
          status: 'Occupied',
          currentActivity: `Event: ${bookingForm.title}`,
          facultyName: bookingForm.facultyName || 'Faculty',
          endTime: bookingForm.time,
          lastUpdated: 'Just now'
        });
      }

      onClose();
    } catch (err) {
      console.error('Booking failed:', err);
      setError(err.message || 'Failed to book room');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-800/95 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-200/50 dark:border-slate-700/60 animate-scaleUp">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex items-center justify-between text-white">
          <div>
            <h3 className="font-extrabold text-xl tracking-tight">Book {room.roomNumber}</h3>
            <p className="text-blue-100 text-xs font-medium">Reserve this room for a class or campus event</p>
          </div>
          <button 
            onClick={onClose} 
            className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">
                Subject / Event Name
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={bookingForm.title}
                  onChange={e => setBookingForm({ ...bookingForm, title: e.target.value })}
                  placeholder="e.g. Extra Lecture: Mathematics"
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium placeholder:text-slate-400 text-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">
                  Date
                </label>
                <input 
                  type="date" 
                  required
                  value={bookingForm.date}
                  onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium text-slate-700 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">
                  Time
                </label>
                <input 
                  type="time" 
                  required
                  value={bookingForm.time}
                  onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium text-slate-700 dark:text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">
                Faculty / Host Name
              </label>
              <input 
                type="text" 
                value={bookingForm.facultyName}
                onChange={e => setBookingForm({ ...bookingForm, facultyName: e.target.value })}
                placeholder="e.g. Dr. Patel"
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium placeholder:text-slate-400 text-slate-800 dark:text-white"
              />
            </div>

            <div className="pt-4 flex gap-3">
              <button 
                type="button" 
                onClick={onClose} 
                className="flex-1 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={submitting}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
              >
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}

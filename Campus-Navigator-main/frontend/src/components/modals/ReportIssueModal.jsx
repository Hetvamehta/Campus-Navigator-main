import React, { useState } from 'react';
import { X, AlertTriangle, Upload } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';

export default function ReportIssueModal({ isOpen, onClose, room }) {
  const { reportIssue, classrooms } = useCampus();

  const [roomId, setRoomId] = useState(room?.id || (classrooms[0]?.id || ''));
  const [reportEquipment, setReportEquipment] = useState('Projector');
  const [reportDescription, setReportDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const currentRoom = room || classrooms.find(c => c.id === roomId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reportDescription.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await reportIssue({
        roomId: currentRoom?.id || roomId,
        roomNumber: currentRoom?.roomNumber || 'Unknown Room',
        building: currentRoom?.building || 'Main Campus',
        floor: currentRoom?.floor || 'Ground Floor',
        equipment: reportEquipment,
        description: reportDescription,
        status: 'Open',
        reportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });

      setReportDescription('');
      onClose();
    } catch (err) {
      console.error('Failed to submit issue:', err);
      setError(err.message || 'Failed to report issue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-800/95 rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-700/60 relative animate-scaleUp">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">Report an Issue</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentRoom ? `Room ${currentRoom.roomNumber} (${currentRoom.building})` : 'Classroom defect report'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-xl transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!room && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-300">
                Select Room
              </label>
              <select
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
              >
                {classrooms.map(c => (
                  <option key={c.id} value={c.id}>Room {c.roomNumber} ({c.building} - {c.floor})</option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-300">
              Equipment / Item
            </label>
            <select 
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
              value={reportEquipment}
              onChange={(e) => setReportEquipment(e.target.value)}
            >
              <option value="Projector">Projector</option>
              <option value="Computer">Computer</option>
              <option value="AC">AC</option>
              <option value="Fan">Fan</option>
              <option value="Chair">Chair</option>
              <option value="Smart Board">Smart Board</option>
              <option value="Lighting">Lighting</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-300">
              Description of Defect
            </label>
            <textarea 
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none h-24"
              placeholder="Describe the issue observed (e.g. Remote missing, display flickering, no power)..."
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              required
            />
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl text-sm transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-all shadow-md cursor-pointer"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Issue'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

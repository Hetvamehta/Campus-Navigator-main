import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';

const PRESET_ACTIVITIES = [
  'No Class',
  'Lecture: Applied Physics',
  'Lecture: Data Structures',
  'Lecture: Basic Mathematics',
  'Lecture: Chemistry',
  'Lecture: Mobile Computing',
  'Lecture: Microprocessors',
  'Lecture: Database Administration',
  'Lecture: Discrete Math',
  'Practical: Java Programming',
  'Practical: Web Development',
  'Practical: Network Analysis',
  'Seminar: Blockchain Trends',
  'Python Workshop',
  'Self Study',
  'AI & Ethics Debate',
  'Hackathon Info Session',
  'Alumni Talk on Web3',
  'Robotics Exhibition'
];

export default function EditRoomModal({ isOpen, onClose, room }) {
  const { updateRoomStatus } = useCampus();

  const [updateStatus, setUpdateStatus] = useState('Available');
  const [updateActivity, setUpdateActivity] = useState('No Class');
  const [updateFaculty, setUpdateFaculty] = useState('');
  const [updateStudentType, setUpdateStudentType] = useState('Degree');
  const [updateSemester, setUpdateSemester] = useState('Sem 1');
  const [updateEndTime, setUpdateEndTime] = useState('16:00');
  const [updateEquipment, setUpdateEquipment] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (room) {
      setUpdateStatus(room.status || 'Available');
      setUpdateActivity(room.currentActivity || 'No Class');
      setUpdateFaculty(room.facultyName || '');
      setUpdateStudentType(room.studentType || 'Degree');
      setUpdateSemester(room.semester || 'Sem 1');
      setUpdateEndTime(room.endTime || '16:00');
      setUpdateEquipment(room.equipment ? JSON.parse(JSON.stringify(room.equipment)) : []);
      setError(null);
    }
  }, [room]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen || !room) return null;

  const handleEquipmentStatusChange = (index, newStatus) => {
    const icon = newStatus === 'Working' ? '✅' : newStatus === 'Not Working' ? '🔴' : '⚠';
    const nextEquipment = [...updateEquipment];
    nextEquipment[index] = { ...nextEquipment[index], status: newStatus, icon };
    setUpdateEquipment(nextEquipment);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const updates = {
        status: updateStatus,
        currentActivity: updateStatus === 'Available' ? 'No Class' : updateActivity,
        facultyName: updateStatus === 'Available' ? '' : updateFaculty,
        studentType: updateStatus === 'Available' ? '' : updateStudentType,
        semester: updateStatus === 'Available' ? '' : updateSemester,
        endTime: updateStatus === 'Available' ? '' : updateEndTime,
        equipment: updateEquipment,
        lastUpdated: 'Just now'
      };

      const success = await updateRoomStatus(room.id, updates);
      if (success === false) {
        throw new Error('Failed to update room status on the server. Please try again.');
      }
      onClose();
    } catch (err) {
      console.error('Failed to update room:', err);
      setError(err.message || 'Failed to update room status');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800/95 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700/60 max-w-md w-full overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-5 flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-lg">Update Room {room.roomNumber}</h3>
            <p className="text-xs text-blue-200 font-medium">{room.building} • {room.floor}</p>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-all border border-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Status Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wide">
              Vacancy Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setUpdateStatus('Available')}
                className={`flex items-center justify-center gap-1.5 py-3 rounded-xl font-bold border transition-all text-xs cursor-pointer ${
                  updateStatus === 'Available' 
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 ring-2 ring-emerald-500/20' 
                    : 'bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60'
                }`}
              >
                <CheckCircle className="h-4 w-4" /> Available
              </button>
              <button
                type="button"
                onClick={() => setUpdateStatus('Occupied')}
                className={`flex items-center justify-center gap-1.5 py-3 rounded-xl font-bold border transition-all text-xs cursor-pointer ${
                  updateStatus === 'Occupied' 
                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 ring-2 ring-rose-500/20' 
                    : 'bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60'
                }`}
              >
                <AlertCircle className="h-4 w-4" /> Occupied
              </button>
              <button
                type="button"
                onClick={() => setUpdateStatus('Event')}
                className={`flex items-center justify-center gap-1.5 py-3 rounded-xl font-bold border transition-all text-xs cursor-pointer ${
                  updateStatus === 'Event' 
                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 ring-2 ring-blue-500/20' 
                    : 'bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/60'
                }`}
              >
                <Calendar className="h-4 w-4" /> Event
              </button>
            </div>
          </div>

          {/* Activity Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wide">
              Current Activity
            </label>
            <select 
              value={updateActivity}
              onChange={(e) => setUpdateActivity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900/50 outline-none font-bold text-sm focus:border-blue-500"
            >
              {!PRESET_ACTIVITIES.includes(updateActivity) && updateActivity && (
                <option value={updateActivity}>{updateActivity}</option>
              )}
              {PRESET_ACTIVITIES.map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>

          {/* Faculty in charge */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wide">
              Faculty in Charge
            </label>
            <input 
              type="text"
              value={updateFaculty}
              onChange={(e) => setUpdateFaculty(e.target.value)}
              placeholder="e.g. Dr. Shah"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-slate-850 dark:text-white bg-slate-50 dark:bg-slate-900/50 outline-none font-bold text-sm focus:border-blue-500"
            />
          </div>

          {(updateStatus === 'Occupied' || updateStatus === 'Event') && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wide">
                    Category
                  </label>
                  <select
                    value={updateStudentType}
                    onChange={(e) => setUpdateStudentType(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900/50 outline-none font-bold text-xs focus:border-blue-500"
                  >
                    <option value="Degree">Degree</option>
                    <option value="Diploma">Diploma</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wide">
                    Semester
                  </label>
                  <select
                    value={updateSemester}
                    onChange={(e) => setUpdateSemester(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-900/50 outline-none font-bold text-xs focus:border-blue-500"
                  >
                    <option value="Sem 1">Sem 1</option>
                    <option value="Sem 2">Sem 2</option>
                    <option value="Sem 3">Sem 3</option>
                    <option value="Sem 4">Sem 4</option>
                    <option value="Sem 5">Sem 5</option>
                    <option value="Sem 6">Sem 6</option>
                    <option value="Sem 7">Sem 7</option>
                    <option value="Sem 8">Sem 8</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wide">
                  Schedule End Time
                </label>
                <input 
                  type="text"
                  value={updateEndTime}
                  onChange={(e) => setUpdateEndTime(e.target.value)}
                  placeholder="e.g. 16:30"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 text-slate-850 dark:text-white bg-slate-50 dark:bg-slate-900/50 outline-none font-bold text-sm focus:border-blue-500"
                  required
                />
              </div>
            </>
          )}

          {/* Equipment Status */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wide">
              Equipment Status
            </label>
            <div className="space-y-2">
              {updateEquipment.map((eq, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700/60">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{eq.name}</span>
                  <select 
                    value={eq.status}
                    onChange={(e) => handleEquipmentStatusChange(idx, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 text-xs font-bold focus:border-blue-500 outline-none bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <option value="Working">Working</option>
                    <option value="Not Working">Not Working</option>
                    <option value="Keyboard Missing">Keyboard Missing</option>
                    <option value="Service Due">Service Due</option>
                  </select>
                </div>
              ))}
              {updateEquipment.length === 0 && (
                <div className="text-xs text-slate-400 dark:text-slate-400 italic">No equipment recorded.</div>
              )}
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-sm transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-all shadow-md cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : 'Save Updates'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

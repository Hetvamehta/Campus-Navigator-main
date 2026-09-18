import React, { useState } from 'react';
import { X, Wrench, AlertOctagon } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';

export default function LogDefectModal({ isOpen, onClose }) {
  const { classrooms, updateEquipmentCondition, reportIssue } = useCampus();

  const [defectForm, setDefectForm] = useState({
    roomId: classrooms[0]?.id || '',
    equipmentName: 'Projector',
    status: 'Not Working',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!defectForm.roomId || !defectForm.equipmentName) return;

    setSubmitting(true);
    setError(null);

    try {
      // 1. Update equipment condition
      await updateEquipmentCondition(defectForm.roomId, defectForm.equipmentName, defectForm.status);

      // 2. Automatically log an open ticket/issue
      const room = classrooms.find(c => c.id === defectForm.roomId);
      await reportIssue({
        roomId: defectForm.roomId,
        roomNumber: room?.roomNumber || 'Unknown',
        building: room?.building || 'Main Campus',
        floor: room?.floor || 'Ground Floor',
        equipment: defectForm.equipmentName,
        description: defectForm.description || `Inspection flag: marked as ${defectForm.status}`,
        status: 'Open',
        reportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });

      onClose();
    } catch (err) {
      console.error('Failed to log defect:', err);
      setError(err.message || 'Failed to log defect');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 animate-scaleUp">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
                Log Equipment Inspection Defect
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct maintenance ticket and equipment flag
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-600 dark:text-slate-300 block mb-1">
              Classroom / Facility
            </label>
            <select
              value={defectForm.roomId}
              onChange={(e) => setDefectForm({ ...defectForm, roomId: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-amber-500 outline-none"
              required
            >
              <option value="">-- Select Room --</option>
              {classrooms.map(c => (
                <option key={c.id} value={c.id}>
                  Room {c.roomNumber} ({c.building} - {c.floor})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-600 dark:text-slate-300 block mb-1">
              Equipment Name
            </label>
            <input
              type="text"
              placeholder="e.g. Projector, AC, Smart Board, VDI Terminal"
              value={defectForm.equipmentName}
              onChange={(e) => setDefectForm({ ...defectForm, equipmentName: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-amber-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="font-bold text-slate-600 dark:text-slate-300 block mb-1">
              Defect Severity / Condition
            </label>
            <select
              value={defectForm.status}
              onChange={(e) => setDefectForm({ ...defectForm, status: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-amber-500 outline-none"
            >
              <option value="Not Working">⚠️ Not Working (Urgent repair needed)</option>
              <option value="Service Due">🔧 Service Due (Preventive maintenance)</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-600 dark:text-slate-300 block mb-1">
              Inspection Notes / Defect Details
            </label>
            <textarea
              rows="3"
              placeholder="Describe the issue observed (e.g. Remote missing, lamp burned out, filter choked)..."
              value={defectForm.description}
              onChange={(e) => setDefectForm({ ...defectForm, description: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold shadow-md cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Save Defect & Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

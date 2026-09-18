/**
 * FloorSelector.jsx
 * Floating vertical floor selector HUD shown when a multi-floor building is selected.
 * Allows instant 1-click drilldown between Ground, 1st, and 2nd floors.
 */

import React from 'react';
import { Layers, ChevronUp, ChevronDown } from 'lucide-react';
import { BUILDING_BY_NAME } from '../../data/campusData';

export default function FloorSelector({
  selectedBuilding,
  selectedFloor,
  onSelectFloor,
  onClose
}) {
  if (!selectedBuilding) return null;

  const building = BUILDING_BY_NAME[selectedBuilding];
  if (!building || building.floors <= 1) return null;

  const floorNames = building.floorNames || ['Ground Floor', 'First Floor', 'Second Floor'];

  return (
    <div className="absolute right-4 top-1/2 -translate-y-1/2 z-30 pointer-events-auto animate-fadeIn">
      <div className="bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl p-3 text-white shadow-2xl flex flex-col items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-blue-400 border-b border-white/10 pb-2 w-full justify-center">
          <Layers className="h-3.5 w-3.5" />
          <span>Floors</span>
        </div>

        {/* Stack from top floor down to ground floor */}
        <div className="flex flex-col gap-1.5 w-full">
          {[...floorNames].reverse().map((fl) => {
            const isSelected = selectedFloor === fl;
            const shortLabel = fl.replace(' Floor', '').replace('Ground', 'G');

            return (
              <button
                key={fl}
                onClick={() => onSelectFloor(isSelected ? null : fl)}
                className={`flex items-center justify-between gap-3 px-3 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-400 shadow-lg scale-105'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 hover:border-white/20'
                }`}
                title={fl}
              >
                <span className="w-5 h-5 rounded-lg bg-black/30 flex items-center justify-center text-[10px] font-mono">
                  {shortLabel[0]}
                </span>
                <span className="text-right truncate">{fl.replace(' Floor', '')}</span>
              </button>
            );
          })}
        </div>

        {selectedFloor && (
          <button
            onClick={() => onSelectFloor(null)}
            className="text-[9px] font-bold text-slate-400 hover:text-white pt-1 hover:underline cursor-pointer"
          >
            Show All
          </button>
        )}
      </div>
    </div>
  );
}

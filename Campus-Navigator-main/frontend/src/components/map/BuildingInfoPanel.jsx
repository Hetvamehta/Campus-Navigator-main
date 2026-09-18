/**
 * BuildingInfoPanel.jsx
 * Compact, modern floating glass panel showing selected building details.
 * Offers quick actions: Enter Building (Floor View), View Directory, Navigate Here.
 */

import React from 'react';
import {
  Building2,
  Navigation,
  Layers,
  X,
  Compass,
  GraduationCap,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { BUILDING_BY_NAME } from '../../data/campusData';

export default function BuildingInfoPanel({
  buildingName,
  onClose,
  onEnterBuilding,
  onNavigateHere,
  rooms = []
}) {
  if (!buildingName) return null;

  const building = BUILDING_BY_NAME[buildingName] || {
    name: buildingName,
    subtitle: 'Campus Facility',
    floors: 1,
    floorNames: ['Ground Floor'],
  };

  const buildingRooms = rooms.filter(r => r.building === buildingName);
  const availableRooms = buildingRooms.filter(r => r.status === 'Available').length;

  return (
    <div className="absolute top-4 right-4 w-80 md:w-96 z-30 pointer-events-auto animate-fadeIn">
      <div className="bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl p-5 text-white shadow-2xl space-y-4">
        {/* Header with icon, name, and close button */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600/30 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-wider text-blue-400 block">
                Campus Building
              </span>
              <h3 className="text-xl font-black text-white tracking-tight">{building.name}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close Panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Subtitle & departments */}
        <p className="text-xs text-slate-300 leading-relaxed">
          {building.subtitle}
        </p>

        {/* Quick Specs / Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5">
            <span className="text-[10px] text-slate-400 block">Floors</span>
            <span className="font-extrabold text-white text-sm">
              {building.floors} {building.floors === 1 ? 'Level' : 'Stories'}
            </span>
          </div>
          {buildingRooms.length > 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5">
              <span className="text-[10px] text-slate-400 block">Classrooms & Labs</span>
              <span className="font-extrabold text-white text-sm">
                {buildingRooms.length} ({availableRooms} Free)
              </span>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5">
              <span className="text-[10px] text-slate-400 block">Access</span>
              <span className="font-extrabold text-emerald-400 text-sm">Open to All</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {building.floors > 0 && buildingRooms.length > 0 ? (
            <button
              onClick={() => onEnterBuilding(building.floorNames[0] || 'Ground Floor')}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-md hover:shadow-lg"
            >
              <Layers className="h-3.5 w-3.5" />
              Explore Floors
            </button>
          ) : (
            <button
              onClick={() => onEnterBuilding(null)}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-md hover:shadow-lg"
            >
              <Compass className="h-3.5 w-3.5" />
              Focus View
            </button>
          )}

          <button
            onClick={() => onNavigateHere(building.entrancePosition ? building.id : building.name)}
            className="flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-md hover:shadow-lg"
          >
            <Navigation className="h-3.5 w-3.5" />
            Navigate Here
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * DebugOverlay.jsx
 * Developer & Diagnostic Overlay for 3D Campus Scene.
 * Displays:
 * - Real-time FPS counter
 * - Current Zoom Level (CAMPUS, AREA, BUILDING, FLOOR, ROOM)
 * - Camera target and position readout
 * - Active selections (Building, Floor, Room)
 * - Navigation engine state
 */

import React, { useState, useEffect } from 'react';
import { Bug, Activity, Compass, Cpu, Layers } from 'lucide-react';

export default function DebugOverlay({
  selectedBuilding,
  selectedFloor,
  selectedRoomId,
  zoomLevel,
  isNavigating,
  progress,
  totalDistance
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [fps, setFps] = useState(60);

  // Simple FPS counter
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationFrameId;

    const measureFps = () => {
      frameCount++;
      const now = performance.now();
      if (now - lastTime >= 500) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }
      animationFrameId = requestAnimationFrame(measureFps);
    };

    animationFrameId = requestAnimationFrame(measureFps);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="absolute bottom-4 right-4 z-30 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/10 text-xs font-mono flex items-center gap-1.5 backdrop-blur-md cursor-pointer transition-all"
        title="Open 3D Map Diagnostics"
      >
        <Bug className="h-3.5 w-3.5 text-amber-400" />
        <span className="hidden sm:inline">Debug</span>
        <span className="text-[10px] text-emerald-400 font-bold">{fps} FPS</span>
      </button>
    );
  }

  return (
    <div className="absolute bottom-4 right-4 z-30 w-72 bg-slate-950/90 backdrop-blur-xl border border-white/15 rounded-2xl p-3.5 text-white shadow-2xl text-xs font-mono space-y-2.5 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 text-amber-400 font-bold">
          <Bug className="h-4 w-4" />
          <span>3D Engine Diagnostics</span>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-slate-400 hover:text-white cursor-pointer px-1"
        >
          ✕
        </button>
      </div>

      <div className="space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-slate-400">Frame Rate:</span>
          <span className={`font-bold ${fps >= 50 ? 'text-emerald-400' : fps >= 30 ? 'text-amber-400' : 'text-rose-400'}`}>
            {fps} FPS
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">LOD Zoom Tier:</span>
          <span className="text-blue-400 font-bold">{zoomLevel || 'CAMPUS'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Building Focus:</span>
          <span className="text-slate-200">{selectedBuilding || 'None (Overview)'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Floor Level:</span>
          <span className="text-slate-200">{selectedFloor || 'All Floors'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Room Target:</span>
          <span className="text-slate-200">{selectedRoomId || 'None'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Wayfinding:</span>
          <span className={isNavigating ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
            {isNavigating ? `Active (${Math.round(progress * 100)}% of ${totalDistance}m)` : 'Idle'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Camera Mode:</span>
          <span className="text-indigo-300">Orthographic Isometric</span>
        </div>
      </div>
    </div>
  );
}

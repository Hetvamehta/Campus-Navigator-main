/**
 * MiniMap.jsx
 * Compact, interactive 2D mini-map overview in the corner.
 * Shows building footprints, paths, current selection, and destination.
 * Clicking any building centers the 3D camera onto it.
 */

import React, { useState } from 'react';
import { Map, Maximize2, Minimize2 } from 'lucide-react';
import { BUILDINGS, ROADS } from '../../data/campusData';

export default function MiniMap({
  selectedBuilding,
  targetLocationId,
  onSelectBuilding
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  // World to MiniMap coordinate transform
  // World bounds: X ~ [-30, 30], Z ~ [-45, 45]
  // SVG viewBox: 0 0 160 200
  const worldToSvg = (x, z) => {
    const svgX = ((x + 32) / 64) * 160;
    const svgY = ((z + 45) / 90) * 200;
    return [svgX, svgY];
  };

  const widthClass = isExpanded ? 'w-56 h-72' : 'w-36 h-48';

  return (
    <div className="absolute top-4 left-4 z-20 pointer-events-auto select-none">
      <div className={`bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl p-2.5 text-white shadow-2xl transition-all duration-300 ${widthClass} flex flex-col`}>
        {/* Header */}
        <div className="flex items-center justify-between px-1 pb-1.5 border-b border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-1.5 text-blue-400">
            <Map className="h-3 w-3" />
            <span>Mini-Map</span>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="hover:text-white cursor-pointer"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
          </button>
        </div>

        {/* 2D SVG Campus Overview */}
        <div className="flex-1 relative overflow-hidden rounded-2xl bg-slate-950/70 mt-1 border border-white/5">
          <svg
            viewBox="0 0 160 200"
            className="w-full h-full"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Campus Grass Base */}
            <rect x="5" y="5" width="150" height="190" rx="12" fill="#2d4a27" />

            {/* Central Roads / Paths */}
            {ROADS.map(road => {
              if (road.points.length < 2) return null;
              const p1 = worldToSvg(road.points[0][0], road.points[0][2]);
              const p2 = worldToSvg(road.points[1][0], road.points[1][2]);
              return (
                <line
                  key={road.id}
                  x1={p1[0]}
                  y1={p1[1]}
                  x2={p2[0]}
                  y2={p2[1]}
                  stroke="#475569"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              );
            })}

            {/* Central Fountain / Plaza */}
            {(() => {
              const [cx, cy] = worldToSvg(0, 0);
              return (
                <circle
                  cx={cx}
                  cy={cy}
                  r="7"
                  fill="#38bdf8"
                  stroke="#1e293b"
                  strokeWidth="2"
                />
              );
            })()}

            {/* Buildings Footprints */}
            {BUILDINGS.map(b => {
              const [bx, by] = worldToSvg(b.position[0], b.position[2]);
              const bw = (b.dimensions.width / 64) * 160;
              const bd = (b.dimensions.depth / 90) * 200;
              const isSelected = selectedBuilding === b.name;

              return (
                <g
                  key={b.id}
                  onClick={() => onSelectBuilding(b.name)}
                  className="cursor-pointer group"
                >
                  <rect
                    x={bx - bw / 2}
                    y={by - bd / 2}
                    width={bw}
                    height={bd}
                    rx="3"
                    fill={isSelected ? '#3b82f6' : '#94a3b8'}
                    stroke={isSelected ? '#60a5fa' : '#334155'}
                    strokeWidth={isSelected ? '2' : '1'}
                    className="transition-colors hover:fill-blue-400"
                  />
                  {isExpanded && (
                    <text
                      x={bx}
                      y={by + 3}
                      fontSize="6"
                      fontWeight="bold"
                      fill="#ffffff"
                      textAnchor="middle"
                      className="pointer-events-none"
                    >
                      {b.name.replace('Central ', '').replace('Block ', 'B')}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Main Gate Marker */}
            {(() => {
              const [gx, gy] = worldToSvg(0, 32);
              return (
                <g>
                  <circle cx={gx} cy={gy} r="3" fill="#10b981" />
                  {isExpanded && (
                    <text x={gx} y={gy - 4} fontSize="5" fill="#10b981" fontWeight="bold" textAnchor="middle">
                      GATE
                    </text>
                  )}
                </g>
              );
            })()}
          </svg>
        </div>
      </div>
    </div>
  );
}

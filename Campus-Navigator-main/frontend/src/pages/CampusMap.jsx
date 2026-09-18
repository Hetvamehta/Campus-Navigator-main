import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  ChevronRight,
  ArrowLeft,
  Layers,
  MapPin,
  Navigation,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Footprints,
  Flame,
  Search,
  CheckCircle2,
  Compass,
  Eye,
  CornerUpRight,
  CornerUpLeft,
  ArrowUp,
  ChevronsUp,
  Flag,
  DoorOpen,
  Info,
  Sliders,
  Sparkles
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import IsometricScene from '../components/map/IsometricScene';
import BuildingInfoPanel from '../components/map/BuildingInfoPanel';
import FloorSelector from '../components/map/FloorSelector';
import MiniMap from '../components/map/MiniMap';
import DebugOverlay from '../components/map/DebugOverlay';
import {
  CAMPUS_LANDMARKS,
  ALL_ROOM_COORDINATES,
  findShortestPath,
  generateTurnByTurnDirections,
  calculateETAs,
  resolveToGraphNodeId
} from '../utils/campusNavGraph';

export default function CampusMap() {
  const { classrooms } = useCampus();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // ─── 3D VIEW & CAMERA STATE ──────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState('3d'); // '3d' | '2d'
  const [followCamera, setFollowCamera] = useState(true);

  // ─── SELECTION STATE ─────────────────────────────────────────────────────────
  const [selectedBuilding, setSelectedBuilding] = useState(searchParams.get('building') || null);
  const [selectedFloor, setSelectedFloor] = useState(searchParams.get('floor') || null);
  const [selectedRoomId, setSelectedRoomId] = useState(searchParams.get('room') || null);

  // ─── WAYFINDING & NAVIGATION ENGINE STATE ────────────────────────────────────
  const [startLocationId, setStartLocationId] = useState('gate_main');
  const [targetLocationId, setTargetLocationId] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMode, setSpeedMode] = useState('walk'); // 'walk' (1.4m/s) | 'run' (3.5m/s)
  const [progress, setProgress] = useState(0); // 0.0 to 1.0
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showFullItinerary, setShowFullItinerary] = useState(false);
  const [roomSearchQuery, setRoomSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const lastSpokenStepRef = useRef(-1);
  const searchContainerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const [zoomLevel, setZoomLevel] = useState('CAMPUS');

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync URL search params
  useEffect(() => {
    const b = searchParams.get('building');
    const f = searchParams.get('floor');
    const r = searchParams.get('room');
    if (b) setSelectedBuilding(b);
    if (f) setSelectedFloor(f);
    if (r) {
      setSelectedRoomId(r);
      setTargetLocationId(r);
      const targetRoom = classrooms.find((c) => c.id === r || c.roomNumber === r);
      if (targetRoom) {
        setSelectedBuilding(targetRoom.building);
        setSelectedFloor(targetRoom.floor);
      }
    }
  }, [searchParams, classrooms]);

  // Merge dynamic classroom status with spatial coordinates
  const enrichedRooms = useMemo(() => {
    const statusMap = new Map();
    (classrooms || []).forEach((c) => {
      statusMap.set(c.id, c);
      statusMap.set(c.roomNumber, c);
    });

    return ALL_ROOM_COORDINATES.map((r) => {
      const live = statusMap.get(r.id) || statusMap.get(r.roomNumber);
      return {
        ...r,
        status: live?.status || 'Available',
        currentActivity: live?.currentActivity || 'Free to use',
        facultyName: live?.facultyName || '',
        equipment: live?.equipment || [],
        capacity: live?.capacity || '60 Students'
      };
    });
  }, [classrooms]);

  // Search filtered rooms for quick locator
  const searchResults = useMemo(() => {
    if (!roomSearchQuery.trim()) return [];
    const q = roomSearchQuery.toLowerCase().trim();
    return enrichedRooms
      .filter(
        (r) =>
          r.roomNumber.toLowerCase().includes(q) ||
          r.building.toLowerCase().includes(q) ||
          r.floor.toLowerCase().includes(q) ||
          r.currentActivity.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [roomSearchQuery, enrichedRooms]);

  // Auto-resolve typed query to first match if user types without clicking
  const effectiveTargetId = useMemo(() => {
    if (targetLocationId) return targetLocationId;
    if (roomSearchQuery.trim() && searchResults.length > 0) {
      return searchResults[0].id;
    }
    return null;
  }, [targetLocationId, roomSearchQuery, searchResults]);

  // Currently inspected room object
  const activeRoom = useMemo(() => {
    const activeId = selectedRoomId || targetLocationId;
    if (!activeId) return null;
    return enrichedRooms.find((r) => r.id === activeId || r.roomNumber === activeId);
  }, [selectedRoomId, targetLocationId, enrichedRooms]);

  // Compute Dijkstra route nodes and turn-by-turn guidance steps
  const { pathNodeIds, routeSteps, totalDistance, etas } = useMemo(() => {
    const finalTarget = targetLocationId || effectiveTargetId;
    if (!finalTarget) {
      return { pathNodeIds: [], routeSteps: [], totalDistance: 0, etas: null };
    }

    const startNode = resolveToGraphNodeId(startLocationId);
    const targetNode = resolveToGraphNodeId(finalTarget);
    const nodes = findShortestPath(startNode, targetNode);
    const steps = generateTurnByTurnDirections(nodes);
    const totalDist = steps.length > 0 ? steps[steps.length - 1].totalDistanceMeters : 0;
    const est = calculateETAs(totalDist);

    return {
      pathNodeIds: nodes,
      routeSteps: steps,
      totalDistance: totalDist,
      etas: est
    };
  }, [startLocationId, targetLocationId, effectiveTargetId]);

  // Calculate current active step index based on avatar progress (0 to 1)
  const currentStepIndex = useMemo(() => {
    if (routeSteps.length === 0) return 0;
    const index = Math.min(
      routeSteps.length - 1,
      Math.floor(progress * routeSteps.length)
    );
    return index;
  }, [progress, routeSteps.length]);

  const activeStep = routeSteps[currentStepIndex] || null;

  // Text-To-Speech (Voice Guidance)
  useEffect(() => {
    if (!voiceEnabled || !activeStep || !isNavigating) return;
    if (lastSpokenStepRef.current === currentStepIndex) return;

    lastSpokenStepRef.current = currentStepIndex;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Play a short chime before voice instruction
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        const audioCtx = audioCtxRef.current;
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = 880;
        osc.type = 'sine';
        gain.gain.value = 0.15;
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
        osc.stop(audioCtx.currentTime + 0.3);
      } catch (e) { /* Audio context not available */ }
      
      // Speak after a short delay for the chime
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(activeStep.instruction);
        utterance.rate = 0.92;
        utterance.pitch = 1.05;
        utterance.volume = 0.9;
        window.speechSynthesis.speak(utterance);
      }, 350);
    }
  }, [currentStepIndex, voiceEnabled, activeStep, isNavigating]);

  // ─── NAVIGATION CONTROLS ─────────────────────────────────────────────────────

  const handleStartNavigation = (targetRoomOrLandmarkId, mode = 'walk') => {
    setTargetLocationId(targetRoomOrLandmarkId);
    setSpeedMode(mode);
    setIsNavigating(true);
    setProgress(0);
    setIsPlaying(true);
    setIsDropdownOpen(false);
    lastSpokenStepRef.current = -1;

    if (viewMode === '2d') setViewMode('3d');
  };

  const handleStopNavigation = () => {
    setIsNavigating(false);
    setIsPlaying(false);
    setProgress(0);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleTogglePlay = () => {
    if (progress >= 0.99) {
      setProgress(0);
      lastSpokenStepRef.current = -1;
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleStepJump = (index) => {
    if (routeSteps.length === 0) return;
    const newProgress = Math.min(0.99, index / routeSteps.length);
    setProgress(newProgress);
  };

  const handleSelectRoom = (room) => {
    setSelectedRoomId(room.id);
    setSelectedBuilding(room.building);
    setSelectedFloor(room.floor);
  };

  // Icon helper for directions
  const getStepIcon = (iconName) => {
    switch (iconName) {
      case 'corner-up-right':
        return <CornerUpRight className="h-5 w-5 text-amber-500" />;
      case 'corner-up-left':
        return <CornerUpLeft className="h-5 w-5 text-amber-500" />;
      case 'chevrons-up':
        return <ChevronsUp className="h-5 w-5 text-blue-500" />;
      case 'door-open':
        return <DoorOpen className="h-5 w-5 text-indigo-500" />;
      case 'flag':
        return <Flag className="h-5 w-5 text-emerald-500" />;
      case 'map-pin':
        return <MapPin className="h-5 w-5 text-emerald-500" />;
      default:
        return <ArrowUp className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* ─── 1. TOP HEADER & MAP CONTROLS ────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              Campus Navigator
            </h2>
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
              Saffrony 3D
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Interactive campus architecture, real-time room locator, and animated walking/running wayfinder.
          </p>
        </div>

        {/* View Controls & Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex bg-slate-100 dark:bg-slate-900/80 p-1 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-xs font-bold">
            <button
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              3D Orbit
            </button>
            <button
              onClick={() => setViewMode('2d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === '2d'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              2D Directory
            </button>
          </div>

          {/* Follow Camera Switch (When in 3D/2.5D) */}
          {viewMode !== '2d' && isNavigating && (
            <button
              onClick={() => setFollowCamera(!followCamera)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                followCamera
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : 'bg-white/80 dark:bg-slate-800/80 text-slate-500 border-slate-200 dark:border-slate-700'
              }`}
              title="Toggle camera following avatar"
            >
              <Eye className="h-3.5 w-3.5" />
              {followCamera ? 'Follow Avatar: ON' : 'Free Orbit: ON'}
            </button>
          )}

          {/* Voice Guidance Toggle */}
          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`p-2 rounded-xl transition-all border cursor-pointer ${
              voiceEnabled
                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-400/40'
                : 'bg-white/80 dark:bg-slate-800/80 text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
            title="Toggle voice turn-by-turn guidance (Text-to-Speech)"
          >
            {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* ─── 2. ROUTE SEARCH & WAYFINDING INPUT BAR (FIXED Z-INDEX STACKING) ──── */}
      <div 
        ref={searchContainerRef}
        className="glass-card rounded-3xl p-4 shadow-sm border border-slate-200/50 dark:border-slate-800/80 relative z-40 overflow-visible space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* From Location */}
          <div className="md:col-span-4 flex items-center gap-2.5 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                Start From
              </span>
              <select
                value={startLocationId}
                onChange={(e) => setStartLocationId(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer truncate"
              >
                <optgroup label="Campus Landmarks">
                  {CAMPUS_LANDMARKS.map((lm) => (
                    <option key={lm.id} value={lm.id} className="dark:bg-slate-900 text-slate-900 dark:text-white">
                      {lm.shortName} ({lm.description.slice(0, 24)}...)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Block 1 Classrooms">
                  {enrichedRooms
                    .filter((r) => r.building === 'Block 1')
                    .map((r) => (
                      <option key={r.id} value={r.id} className="dark:bg-slate-900 text-slate-900 dark:text-white">
                        Room {r.roomNumber} ({r.floor})
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Block 2 Classrooms">
                  {enrichedRooms
                    .filter((r) => r.building === 'Block 2')
                    .map((r) => (
                      <option key={r.id} value={r.id} className="dark:bg-slate-900 text-slate-900 dark:text-white">
                        Room {r.roomNumber} ({r.floor})
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* To Location (Destination Search & Popover Dropdown) */}
          <div className="md:col-span-5 relative">
            <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-800 focus-within:ring-2 focus-within:ring-blue-500/30">
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Navigation className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                  Destination Room / Facility
                </span>
                <input
                  type="text"
                  value={roomSearchQuery}
                  onFocus={() => setIsDropdownOpen(true)}
                  onChange={(e) => {
                    setRoomSearchQuery(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (searchResults.length > 0) {
                        const rm = searchResults[0];
                        setTargetLocationId(rm.id);
                        setSelectedRoomId(rm.id);
                        setSelectedBuilding(rm.building);
                        setSelectedFloor(rm.floor);
                        setRoomSearchQuery(`Room ${rm.roomNumber} - ${rm.building}`);
                        setIsDropdownOpen(false);
                        handleStartNavigation(rm.id, 'walk');
                      }
                    }
                  }}
                  placeholder={
                    targetLocationId
                      ? `Selected: ${targetLocationId}`
                      : 'Search room (e.g. 102, 205, Library...)'
                  }
                  className="w-full bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 outline-none placeholder-slate-400"
                />
              </div>
              {(targetLocationId || roomSearchQuery) && (
                <button
                  onClick={() => {
                    setTargetLocationId(null);
                    setRoomSearchQuery('');
                    setIsDropdownOpen(false);
                    setIsNavigating(false);
                  }}
                  className="text-[10px] font-bold text-rose-500 hover:underline cursor-pointer px-1.5 py-0.5 rounded"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Floating Dropdown Results (Guaranteed High Z-Index Over Canvas) */}
            {isDropdownOpen && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 animate-fadeIn">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/80 text-[10px] font-extrabold uppercase text-slate-500 dark:text-slate-400 flex items-center justify-between">
                  <span>Matching Rooms & Labs ({searchResults.length})</span>
                  <span className="text-[9px] lowercase text-slate-400">press enter to select first</span>
                </div>
                {searchResults.map((rm) => (
                  <div
                    key={rm.id}
                    onClick={() => {
                      setTargetLocationId(rm.id);
                      setSelectedRoomId(rm.id);
                      setSelectedBuilding(rm.building);
                      setSelectedFloor(rm.floor);
                      setRoomSearchQuery(`Room ${rm.roomNumber} - ${rm.building}`);
                      setIsDropdownOpen(false);
                      handleStartNavigation(rm.id, 'walk');
                    }}
                    className="p-3 hover:bg-blue-50/80 dark:hover:bg-slate-800/90 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                        <span className="text-blue-600 dark:text-blue-400">Room {rm.roomNumber}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                          • {rm.building} ({rm.floor})
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{rm.currentActivity}</div>
                    </div>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        rm.status === 'Available'
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                          : rm.status === 'Occupied'
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                          : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                      }`}
                    >
                      {rm.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons: Walk (🚶) vs Run (🏃) */}
          <div className="md:col-span-3 flex items-center gap-2">
            <button
              onClick={() => {
                const finalTarget = targetLocationId || effectiveTargetId;
                if (finalTarget) {
                  handleStartNavigation(finalTarget, 'walk');
                }
              }}
              disabled={!effectiveTargetId}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
                effectiveTargetId
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Footprints className="h-4 w-4" />
              Walk (1x)
            </button>
            <button
              onClick={() => {
                const finalTarget = targetLocationId || effectiveTargetId;
                if (finalTarget) {
                  handleStartNavigation(finalTarget, 'run');
                }
              }}
              disabled={!effectiveTargetId}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
                effectiveTargetId
                  ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-md hover:shadow-lg'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Flame className="h-4 w-4" />
              Sprint / Run
            </button>
          </div>
        </div>

        {/* Quick Destination Pills for Instant 1-Click Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 text-xs no-scrollbar">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 shrink-0 mr-1">
            Quick Select:
          </span>
          {[
            { label: 'Room 101', id: 'B1-101' },
            { label: 'Room 102', id: 'B1-102' },
            { label: 'Room 205', id: 'B1-205' },
            { label: 'Electrical Lab', id: 'B1-108' },
            { label: 'Room 112 (B2)', id: 'B2-112' },
            { label: 'Central Library', id: 'library-main' },
            { label: 'Canteen', id: 'canteen-main' },
            { label: 'Auditorium', id: 'auditorium-main' },
            { label: 'Sports Ground', id: 'sports-ground' },
          ].map((chip) => {
            const isSelected = targetLocationId === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => {
                  setTargetLocationId(chip.id);
                  setSelectedRoomId(chip.id);
                  setRoomSearchQuery(chip.label);
                  setIsDropdownOpen(false);
                  handleStartNavigation(chip.id, 'walk');
                }}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold shrink-0 transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                    : 'bg-slate-100/90 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200/60 dark:border-slate-700'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── 3. INTERACTIVE ISOMETRIC 3D CANVAS & HUD OVERLAYS ────────────────────── */}
      {viewMode !== '2d' && (
        <div className="relative z-10 w-full h-[560px] md:h-[680px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-800 bg-sky-950">
          <IsometricScene
            selectedBuilding={selectedBuilding}
            selectedFloor={selectedFloor}
            selectedRoomId={selectedRoomId}
            onSelectBuilding={(bName) => {
              setSelectedBuilding(bName);
              setSelectedRoomId(null);
              setSearchParams({ building: bName });
            }}
            onSelectFloor={(fName) => {
              setSelectedFloor(fName);
              if (fName) {
                setSearchParams({ building: selectedBuilding, floor: fName });
              }
            }}
            onSelectRoom={(r) => handleSelectRoom(r)}
            startLocationId={startLocationId}
            targetLocationId={targetLocationId || effectiveTargetId}
            isNavigating={isNavigating}
            isPlaying={isPlaying}
            speedMode={speedMode}
            progress={progress}
            onProgressChange={(newP) => setProgress(newP)}
            followCamera={followCamera}
            classrooms={classrooms}
            onZoomLevelChange={(lvl) => setZoomLevel(lvl)}
          />

          {/* 3A. Interactive 2D Mini-Map Overview */}
          {!isNavigating && (
            <MiniMap
              selectedBuilding={selectedBuilding}
              targetLocationId={targetLocationId || effectiveTargetId}
              onSelectBuilding={(bName) => {
                setSelectedBuilding(bName);
                setSelectedFloor(null);
                setSelectedRoomId(null);
                setSearchParams({ building: bName });
              }}
            />
          )}

          {/* 3B. Floating Building Info Panel */}
          {!isNavigating && selectedBuilding && !activeRoom && (
            <BuildingInfoPanel
              buildingName={selectedBuilding}
              rooms={enrichedRooms}
              onClose={() => {
                setSelectedBuilding(null);
                setSelectedFloor(null);
                setSelectedRoomId(null);
                setSearchParams({});
              }}
              onEnterBuilding={(floor) => {
                const targetFloor = floor || 'Ground Floor';
                setSelectedFloor(targetFloor);
                setSearchParams({ building: selectedBuilding, floor: targetFloor });
              }}
              onNavigateHere={(targetId) => {
                const landmark = CAMPUS_LANDMARKS.find(lm => lm.building === selectedBuilding);
                const dest = landmark ? landmark.id : (selectedBuilding === 'Block 1' ? 'b1-entrance' : 'b2-entrance');
                setTargetLocationId(dest);
                handleStartNavigation(dest, 'walk');
              }}
            />
          )}

          {/* 3C. Building Floor Selector HUD */}
          {!isNavigating && selectedBuilding && (
            <FloorSelector
              selectedBuilding={selectedBuilding}
              selectedFloor={selectedFloor}
              onSelectFloor={(fl) => {
                setSelectedFloor(fl);
                if (fl) {
                  setSearchParams({ building: selectedBuilding, floor: fl });
                } else {
                  setSearchParams({ building: selectedBuilding });
                }
              }}
              onClose={() => setSelectedFloor(null)}
            />
          )}

          {/* ─── 3A. FLOATING NAVIGATION HUD (WALKS/RUNS WITH ME) ─────────── */}
          {isNavigating && routeSteps.length > 0 && (
            <div className="absolute top-4 left-4 right-4 md:right-auto md:w-96 z-20 pointer-events-auto">
              <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-3xl p-4 text-white shadow-2xl space-y-3.5">
                {/* Active Step Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                      Live Navigation • Step {currentStepIndex + 1} of {routeSteps.length}
                    </span>
                  </div>
                  <button
                    onClick={handleStopNavigation}
                    className="text-[10px] font-bold text-slate-400 hover:text-white px-2 py-0.5 rounded-lg hover:bg-white/10 cursor-pointer"
                  >
                    End Route
                  </button>
                </div>

                {/* Primary Instruction Card */}
                {activeStep && (
                  <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-2xl p-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                      {getStepIcon(activeStep.icon)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-extrabold text-white leading-snug">
                        {activeStep.instruction}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-[11px] font-bold text-slate-400">
                        <span>Segment: {activeStep.distanceMeters}m</span>
                        <span>•</span>
                        <span>Total: {totalDistance}m</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ETA & Speed Indicator */}
                {etas && (
                  <div className="flex items-center justify-between text-xs font-extrabold bg-white/5 px-3 py-2 rounded-xl">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Footprints className="h-3.5 w-3.5 text-blue-400" />
                      <span>{speedMode === 'run' ? 'Running ETA:' : 'Walking ETA:'}</span>
                      <span className="text-amber-400 font-black">
                        {speedMode === 'run' ? etas.runTimeStr : etas.walkTimeStr}
                      </span>
                    </div>
                    <button
                      onClick={() => setSpeedMode(speedMode === 'walk' ? 'run' : 'walk')}
                      className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
                    >
                      {speedMode === 'walk' ? 'Switch to Sprint 🏃' : 'Switch to Walk 🚶'}
                    </button>
                  </div>
                )}

                {/* Scrubbable Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>Progress</span>
                    <span>{Math.round(progress * 100)}% Completed</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={progress}
                    onChange={(e) => {
                      setProgress(parseFloat(e.target.value));
                      lastSpokenStepRef.current = -1;
                    }}
                    className="w-full accent-blue-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                  />
                </div>

                {/* Controls (Prev, Play/Pause, Next, Reset) */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleStepJump(Math.max(0, currentStepIndex - 1))}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-slate-300 cursor-pointer"
                      title="Previous Waypoint"
                    >
                      <ChevronRight className="h-4 w-4 rotate-180" />
                    </button>

                    <button
                      onClick={handleTogglePlay}
                      className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black cursor-pointer shadow-lg"
                    >
                      {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {isPlaying ? 'Pause Walker' : progress >= 0.99 ? 'Restart' : 'Resume Walker'}
                    </button>

                    <button
                      onClick={() =>
                        handleStepJump(Math.min(routeSteps.length - 1, currentStepIndex + 1))
                      }
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-slate-300 cursor-pointer"
                      title="Next Waypoint"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setProgress(0);
                        lastSpokenStepRef.current = -1;
                      }}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-slate-300 cursor-pointer"
                      title="Reset Avatar to Start"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>

                    <button
                      onClick={() => setShowFullItinerary(!showFullItinerary)}
                      className="text-[10px] font-bold text-blue-400 hover:underline cursor-pointer"
                    >
                      {showFullItinerary ? 'Hide Steps' : 'All Steps'}
                    </button>
                  </div>
                </div>

                {/* Expandable Itinerary Checklist */}
                {showFullItinerary && (
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pt-2 border-t border-white/10 text-xs">
                    {routeSteps.map((st, i) => {
                      const isPast = i < currentStepIndex;
                      const isCurrent = i === currentStepIndex;
                      return (
                        <div
                          key={i}
                          onClick={() => handleStepJump(i)}
                          className={`p-2 rounded-xl flex items-center gap-2.5 cursor-pointer transition-all ${
                            isCurrent
                              ? 'bg-blue-600/30 border border-blue-500/50 text-white'
                              : isPast
                              ? 'bg-white/5 text-slate-400 line-through'
                              : 'hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">#{i + 1}</span>
                          <span className="flex-1 truncate">{st.instruction}</span>
                          <span className="text-[10px] font-bold text-slate-400 shrink-0">
                            {st.distanceMeters}m
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─── 3B. SELECTED ROOM QUICK-ACTION DRAWER ─────────────────────── */}
          {activeRoom && (
            <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-20 pointer-events-auto">
              <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-3xl p-4 text-white shadow-2xl space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                      {activeRoom.building} • {activeRoom.floor}
                    </span>
                    <h3 className="text-xl font-black text-white">Room {activeRoom.roomNumber}</h3>
                  </div>
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                      activeRoom.status === 'Available'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : activeRoom.status === 'Occupied'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}
                  >
                    {activeRoom.status}
                  </span>
                </div>

                <div className="bg-white/5 rounded-2xl p-2.5 text-xs text-slate-300 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Activity:</span>
                    <span className="font-bold text-white truncate max-w-44">
                      {activeRoom.currentActivity}
                    </span>
                  </div>
                  {activeRoom.facultyName && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Faculty:</span>
                      <span className="font-bold text-white truncate max-w-44">
                        {activeRoom.facultyName}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400">Capacity:</span>
                    <span className="font-bold text-white">{activeRoom.capacity}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleStartNavigation(activeRoom.id, 'walk')}
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black cursor-pointer shadow-md"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Navigate
                  </button>
                  <button
                    onClick={() => navigate(`/room/${activeRoom.id}`)}
                    className="py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/10 cursor-pointer text-center"
                  >
                    Full Details
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3F. Developer / Diagnostic Debug Overlay */}
          <DebugOverlay
            selectedBuilding={selectedBuilding}
            selectedFloor={selectedFloor}
            selectedRoomId={selectedRoomId}
            zoomLevel={zoomLevel}
            isNavigating={isNavigating}
            progress={progress}
            totalDistance={totalDistance}
          />

          {/* 3G. Canvas Interaction Hint */}
          <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-300 border border-white/10 pointer-events-none hidden sm:block">
            Isometric 3D: Left Drag to Orbit • Right Drag to Pan • Wheel to Zoom • Click Building/Room to Explore
          </div>
        </div>
      )}

      {/* ─── 4. TRADITIONAL 2D FLOORPLAN & DIRECTORY ─────────────────────────── */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/80 pb-4">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-extrabold text-slate-800 dark:text-white">
              Campus Buildings & Floor Directory
            </h3>
          </div>

          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-2xl text-[10px] font-bold uppercase tracking-wider">
            <button
              onClick={() => {
                setSelectedBuilding(null);
                setSelectedFloor(null);
                setSearchParams({});
              }}
              className={`hover:underline cursor-pointer ${!selectedBuilding ? 'font-black underline' : ''}`}
            >
              All Buildings
            </button>
            {selectedBuilding && (
              <>
                <ChevronRight className="h-3 w-3 text-slate-400" />
                <button
                  onClick={() => {
                    setSelectedFloor(null);
                    setSearchParams({ building: selectedBuilding });
                  }}
                  className={`hover:underline cursor-pointer ${!selectedFloor ? 'font-black underline' : ''}`}
                >
                  {selectedBuilding}
                </button>
              </>
            )}
            {selectedFloor && (
              <>
                <ChevronRight className="h-3 w-3 text-slate-400" />
                <span className="font-black text-indigo-900 dark:text-indigo-200">{selectedFloor}</span>
              </>
            )}
          </div>
        </div>

        {/* STEP A: BUILDINGS SELECTOR */}
        {!selectedBuilding && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['Block 1', 'Block 2'].map((bName) => {
              const bRooms = enrichedRooms.filter((r) => r.building === bName);
              const totalRooms = bRooms.length;
              const availableRooms = bRooms.filter((r) => r.status === 'Available').length;

              return (
                <div
                  key={bName}
                  onClick={() => {
                    setSelectedBuilding(bName);
                    setSelectedFloor(null);
                    setSearchParams({ building: bName });
                  }}
                  className="glass-card glass-card-hover rounded-3xl p-7 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="bg-gradient-to-tr from-blue-50 to-blue-100 dark:from-blue-950/60 dark:to-blue-900/60 text-blue-600 dark:text-blue-300 p-4 rounded-2xl w-fit mb-5 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                    <Building2 className="h-7 w-7" />
                  </div>
                  <div>
                    <h4 className="font-black text-xl text-slate-800 dark:text-white mb-1">{bName}</h4>
                    <p className="text-slate-400 text-xs mb-5">
                      {bName === 'Block 1'
                        ? 'Computer Engineering, IT & Applied Sciences'
                        : 'Mechanical, Civil, Workshops & Research Labs'}
                    </p>
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-500 dark:text-slate-300">{totalRooms} Classrooms</span>
                    <span className="text-emerald-700 dark:text-emerald-300 font-extrabold bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1 rounded-lg">
                      {availableRooms} Vacant
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* STEP B: FLOOR SELECTOR */}
        {selectedBuilding && !selectedFloor && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setSelectedBuilding(null);
                  setSearchParams({});
                }}
                className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-slate-600 dark:text-slate-200 cursor-pointer shadow-xs"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
              </button>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight">
                Select Floor in {selectedBuilding}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Ground Floor', 'First Floor', 'Second Floor'].map((fl) => {
                const floorRooms = enrichedRooms.filter(
                  (r) => r.building === selectedBuilding && r.floor === fl
                );
                const totalRooms = floorRooms.length;
                const availableRooms = floorRooms.filter((r) => r.status === 'Available').length;

                return (
                  <div
                    key={fl}
                    onClick={() => {
                      setSelectedFloor(fl);
                      setSearchParams({ building: selectedBuilding, floor: fl });
                    }}
                    className="glass-card glass-card-hover rounded-3xl p-6 cursor-pointer flex flex-col justify-between group"
                  >
                    <div className="bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-200 p-3.5 rounded-2xl w-fit mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                      <Layers className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-lg text-slate-800 dark:text-white mb-1">{fl}</h4>
                      <p className="text-slate-400 text-xs mb-4">Classrooms & Laboratories</p>
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex justify-between items-center text-xs font-bold">
                      <span className="text-slate-500 dark:text-slate-300">{totalRooms} Classrooms</span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-extrabold bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1 rounded-lg">
                        {availableRooms} Vacant
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP C: CLASSROOMS GRID */}
        {selectedBuilding && selectedFloor && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setSelectedFloor(null);
                    setSearchParams({ building: selectedBuilding });
                  }}
                  className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-slate-600 dark:text-slate-200 cursor-pointer shadow-xs"
                >
                  <ArrowLeft className="h-4.5 w-4.5" />
                </button>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight">
                  {selectedBuilding} • {selectedFloor}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrichedRooms
                .filter((r) => r.building === selectedBuilding && r.floor === selectedFloor)
                .map((rm) => {
                  const isSelected = selectedRoomId === rm.id;

                  return (
                    <div
                      key={rm.id}
                      onClick={() => handleSelectRoom(rm)}
                      className={`glass-card rounded-3xl p-6 cursor-pointer flex flex-col justify-between gap-4 transition-all duration-300 relative ${
                        isSelected
                          ? 'border-blue-500 ring-4 ring-blue-500/20 shadow-xl'
                          : 'hover:border-blue-400 hover:shadow-lg'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                            Classroom
                          </span>
                          <h4 className="font-extrabold text-xl text-slate-800 dark:text-white">
                            {rm.roomNumber}
                          </h4>
                        </div>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                            rm.status === 'Available'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                              : rm.status === 'Occupied'
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50'
                              : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60'
                          }`}
                        >
                          {rm.status}
                        </span>
                      </div>

                      <div className="bg-slate-50/70 dark:bg-slate-900/40 p-3.5 rounded-2xl border border-slate-150 dark:border-slate-800/60 text-xs font-bold text-slate-500 dark:text-slate-300 space-y-1">
                        <div className="flex justify-between">
                          <span>Activity:</span>
                          <span className="text-slate-800 dark:text-white font-bold truncate max-w-40">
                            {rm.currentActivity}
                          </span>
                        </div>
                        {rm.facultyName && (
                          <div className="flex justify-between">
                            <span>Faculty:</span>
                            <span className="text-slate-800 dark:text-white font-bold truncate max-w-40">
                              {rm.facultyName}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartNavigation(rm.id, 'walk');
                          }}
                          className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          Walk Here
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/room/${rm.id}`);
                          }}
                          className="py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-all cursor-pointer text-center"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

import { ALL_ROOMS, BUILDINGS, getZoomLevel } from '../../data/campusData';
import {
  findShortestPath,
  createSplineFromPath,
  resolveToGraphNodeId
} from '../../utils/campusNavGraph';

import CampusGround from './CampusGround';
import BuildingRenderer from './BuildingRenderer';
import Trees from './Trees';
import CameraController from './CameraController';

import NavigationPath3D from './NavigationPath3D';
import WalkerAvatar from './WalkerAvatar';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught 3D Scene error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-red-400 p-6 font-mono text-xs text-center space-y-2">
          <p className="font-bold text-sm text-red-300">Error rendering 3D scene</p>
          <p className="text-red-400 bg-red-950/60 p-3 rounded-xl border border-red-800 max-w-xl text-left overflow-auto">
            {this.state.error?.message || String(this.state.error)}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold cursor-pointer mt-2"
          >
            Retry 3D View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function IsometricScene({
  selectedBuilding = null,
  selectedFloor = null,
  selectedRoomId = null,
  onSelectBuilding,
  onSelectFloor,
  onSelectRoom,
  startLocationId = 'gate_main',
  targetLocationId = null,
  isNavigating = false,
  isPlaying = false,
  speedMode = 'walk',
  progress = 0,
  onProgressChange,
  followCamera = true,
  classrooms = [],
  onZoomLevelChange = null
}) {
  // Zoom level state
  const [zoomLevel, setZoomLevel] = useState(getZoomLevel(15)); // Default zoom is 15

  // Room data enrichment
  const enrichedRooms = useMemo(() => {
    const statusMap = new Map();
    (classrooms || []).forEach((c) => {
      statusMap.set(c.id, c);
      statusMap.set(c.roomNumber, c);
    });

    return ALL_ROOMS.map((r) => {
      const live = statusMap.get(r.id) || statusMap.get(r.roomNumber);
      return {
        ...r,
        status: live?.status || 'Available',
        currentActivity: live?.currentActivity || 'Free to use',
        facultyName: live?.facultyName || '',
        equipment: live?.equipment || []
      };
    });
  }, [classrooms]);

  // Path computation
  const startNode = useMemo(() => resolveToGraphNodeId(startLocationId), [startLocationId]);
  const targetNode = useMemo(() => resolveToGraphNodeId(targetLocationId), [targetLocationId]);

  const pathNodeIds = useMemo(() => {
    if (!targetLocationId) return [];
    return findShortestPath(startNode, targetNode);
  }, [startNode, targetNode, targetLocationId]);

  const pathCurve = useMemo(() => {
    if (pathNodeIds.length < 2) return null;
    return createSplineFromPath(pathNodeIds);
  }, [pathNodeIds]);

  return (
    <div className="w-full h-full relative select-none">
      <ErrorBoundary>
        <Canvas
          orthographic
          shadows
          camera={{ position: [60, 60, 60], zoom: 15, near: 0.1, far: 1000 }}
          gl={{ 
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.2
          }}
        >
          <color attach="background" args={['#a8d8ea']} />

          {/* Lighting */}
          <ambientLight intensity={0.4} color="#ffeedd" />
          <directionalLight
            position={[40, 60, 30]}
            intensity={1.5}
            color="#ffffff"
            castShadow
            shadow-mapSize-width={4096}
            shadow-mapSize-height={4096}
            shadow-camera-far={200}
            shadow-camera-left={-50}
            shadow-camera-right={50}
            shadow-camera-top={50}
            shadow-camera-bottom={-50}
          />
          <directionalLight position={[-30, 20, -10]} intensity={0.3} color="#e0f0ff" />
          <directionalLight position={[-20, 40, -40]} intensity={0.2} />
          <hemisphereLight skyColor="#87ceeb" groundColor="#3a5f3a" intensity={0.3} />

          {/* Ground Shadows */}
          <ContactShadows
            position={[0, 0.01, 0]}
            resolution={1024}
            scale={120}
            blur={2}
            opacity={0.5}
            far={10}
            color="#000000"
          />

          {/* Scene Structure */}
          <CampusGround zoomLevel={zoomLevel} />
          <BuildingRenderer 
            buildings={BUILDINGS}
            enrichedRooms={enrichedRooms}
            selectedBuilding={selectedBuilding}
            selectedFloor={selectedFloor}
            selectedRoomId={selectedRoomId}
            onSelectBuilding={onSelectBuilding}
            onSelectFloor={onSelectFloor}
            onSelectRoom={onSelectRoom}
            zoomLevel={zoomLevel}
          />
          <Trees zoomLevel={zoomLevel} />
          
          <CameraController 
            selectedBuilding={selectedBuilding}
            selectedFloor={selectedFloor}
            selectedRoomId={selectedRoomId}
            followCamera={followCamera}
            isNavigating={isNavigating}
            zoomLevel={zoomLevel}
            setZoomLevel={(lvl) => {
              setZoomLevel(lvl);
              if (onZoomLevelChange) onZoomLevelChange(lvl);
            }}
            onZoomLevelChange={onZoomLevelChange}
          />

          {/* Navigation Elements */}
          {isNavigating && pathCurve && (
            <>
              <NavigationPath3D curve={pathCurve} speedMode={speedMode} />
              <WalkerAvatar
                curve={pathCurve}
                isPlaying={isPlaying}
                speedMode={speedMode}
                progress={progress}
                onProgressChange={onProgressChange}
                followCamera={followCamera}
              />
            </>
          )}
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}

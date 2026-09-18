/**
 * CameraController.jsx
 * Smooth, jitter-free Isometric Camera Controller with OrbitControls.
 * Handles:
 * 1. Orthographic isometric camera navigation (orbit, pan, zoom)
 * 2. Exponential lerp transitions for building and floor focus (no teleporting/jitter)
 * 3. Dynamic zoom level tracking (CAMPUS, AREA, BUILDING, FLOOR, ROOM, INTERIOR)
 * 4. Avatar follow mode during navigation
 */

import React, { useRef, useEffect, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { BUILDING_BY_NAME, FLOOR_HEIGHTS, getZoomLevel } from '../../data/campusData';

// Isometric view offset vector (normalized ~45° azimuth, ~40° elevation)
const ISO_OFFSET_DEFAULT = new THREE.Vector3(60, 60, 60);
const ISO_OFFSET_BUILDING = new THREE.Vector3(25, 25, 25);
const ISO_OFFSET_FLOOR = new THREE.Vector3(15, 18, 15);

export default function CameraController({
  selectedBuilding = null,
  selectedFloor = null,
  selectedRoomId = null,
  followCamera = false,
  isNavigating = false,
  zoomLevel = 'CAMPUS',
  setZoomLevel = null,
  onZoomLevelChange = null,
  targetLocation = null,
}) {
  const { camera } = useThree();
  const controlsRef = useRef();

  // Target values for smooth interpolation
  const targetCamPos = useRef(new THREE.Vector3(60, 60, 60));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const targetZoom = useRef(15);
  const isTransitioning = useRef(false);

  // Throttled zoom level tracking
  const lastZoomLevel = useRef(zoomLevel);
  const lastZoomCheckTime = useRef(0);

  // Calculate desired camera target whenever selection props change
  useEffect(() => {
    if (followCamera && isNavigating) {
      // Handled in useFrame when following avatar/target
      return;
    }

    if (selectedBuilding && BUILDING_BY_NAME[selectedBuilding]) {
      const b = BUILDING_BY_NAME[selectedBuilding];
      const bx = b.position[0];
      const bz = b.position[2];
      let by = 2;
      let zoom = 32;

      if (selectedFloor && FLOOR_HEIGHTS[selectedFloor] !== undefined) {
        by = FLOOR_HEIGHTS[selectedFloor] + 1.5;
        zoom = 60;
        targetCamPos.current.set(
          bx + ISO_OFFSET_FLOOR.x,
          by + ISO_OFFSET_FLOOR.y,
          bz + ISO_OFFSET_FLOOR.z
        );
      } else {
        targetCamPos.current.set(
          bx + ISO_OFFSET_BUILDING.x,
          by + ISO_OFFSET_BUILDING.y,
          bz + ISO_OFFSET_BUILDING.z
        );
      }

      targetLookAt.current.set(bx, by, bz);
      targetZoom.current = zoom;
      isTransitioning.current = true;
    } else {
      // Default Campus Overview
      targetCamPos.current.copy(ISO_OFFSET_DEFAULT);
      targetLookAt.current.set(0, 0, 0);
      targetZoom.current = 15;
      isTransitioning.current = true;
    }
  }, [selectedBuilding, selectedFloor, selectedRoomId, followCamera, isNavigating]);

  // Frame-by-frame smooth update loop (P0: completely eliminates snapping & jitter)
  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Frame-rate independent lerp factor: 1 - exp(-speed * delta)
    const lerpFactor = 1 - Math.exp(-4.5 * delta);

    if (isTransitioning.current) {
      // Interpolate camera position
      camera.position.lerp(targetCamPos.current, lerpFactor);

      // Interpolate controls target (lookAt point)
      controls.target.lerp(targetLookAt.current, lerpFactor);

      // Interpolate orthographic zoom
      const prevZoom = camera.zoom;
      camera.zoom = THREE.MathUtils.lerp(camera.zoom, targetZoom.current, lerpFactor);
      if (Math.abs(camera.zoom - prevZoom) > 0.001) {
        camera.updateProjectionMatrix();
      }

      // Check if close enough to stop active transition
      const posDist = camera.position.distanceTo(targetCamPos.current);
      const targetDist = controls.target.distanceTo(targetLookAt.current);
      const zoomDiff = Math.abs(camera.zoom - targetZoom.current);

      if (posDist < 0.05 && targetDist < 0.05 && zoomDiff < 0.1) {
        isTransitioning.current = false;
      }

      controls.update();
    }

    // Throttled zoom level change detection (~10Hz)
    const now = state.clock.getElapsedTime();
    if (now - lastZoomCheckTime.current > 0.1) {
      lastZoomCheckTime.current = now;
      const currentLevel = getZoomLevel(camera.zoom);
      if (currentLevel !== lastZoomLevel.current) {
        lastZoomLevel.current = currentLevel;
        if (setZoomLevel) setZoomLevel(currentLevel);
        if (onZoomLevelChange) onZoomLevelChange(currentLevel);
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={true}
      dampingFactor={0.06}
      enableRotate={!followCamera || !isNavigating}
      enablePan={true}
      enableZoom={true}
      // Camera angle constraints for isometric feel
      minPolarAngle={0.35} // ~20° from zenith
      maxPolarAngle={Math.PI / 2 - 0.1} // ~84° (prevent going below ground)
      // Zoom constraints for OrthographicCamera
      minZoom={8}
      maxZoom={250}
      target={[0, 0, 0]}
    />
  );
}

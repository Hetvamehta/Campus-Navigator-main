import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * NavigationPath3D
 * Renders the glowing 3D route trajectory with animated chevron pulses
 * and destination target beacon.
 */
export default function NavigationPath3D({ curve, waypoints = [], speedMode = 'walk' }) {
  const pulseRef = useRef();
  const destRingRef = useRef();

  // Create tube geometry from spline curve
  const tubeGeometry = useMemo(() => {
    if (!curve) return null;
    return new THREE.TubeGeometry(curve, 120, 0.1, 8, false);
  }, [curve]);

  // Destination point
  const endPoint = useMemo(() => {
    if (curve) return curve.getPointAt(1);
    if (waypoints.length > 0) return new THREE.Vector3(...waypoints[waypoints.length - 1]);
    return null;
  }, [curve, waypoints]);

  // Start point
  const startPoint = useMemo(() => {
    if (curve) return curve.getPointAt(0);
    if (waypoints.length > 0) return new THREE.Vector3(...waypoints[0]);
    return null;
  }, [curve, waypoints]);

  useFrame(() => {
    if (destRingRef.current) {
      destRingRef.current.rotation.z += 0.005; // Very slow rotation, barely noticeable
    }
  });

  if (!curve || !tubeGeometry) return null;

  const pathColor = speedMode === 'run' ? '#f59e0b' : '#3b82f6';
  const emissiveColor = speedMode === 'run' ? '#d97706' : '#2563eb';

  return (
    <group>
      {/* 3D Glowing Tube Line */}
      <mesh geometry={tubeGeometry}>
        <meshStandardMaterial
          color={pathColor}
          emissive={emissiveColor}
          emissiveIntensity={0.3}
          roughness={0.2}
          metalness={0.3}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Start Origin Marker */}
      {startPoint && (
        <group position={[startPoint.x, startPoint.y, startPoint.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.5, 24]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {/* Destination Target Beacon */}
      {endPoint && (
        <group position={[endPoint.x, endPoint.y, endPoint.z]}>
          {/* Concentric glowing rings */}
          <group ref={destRingRef} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.5, 0.8, 32]} />
            <meshBasicMaterial color={pathColor} transparent opacity={0.7} side={THREE.DoubleSide} />
          </group>

          {/* Vertical light beam reaching into sky */}
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.15, 0.45, 3, 16]} />
            <meshBasicMaterial color={pathColor} transparent opacity={0.15} side={THREE.DoubleSide} />
          </mesh>

          {/* Glowing Target Sphere */}
          <mesh position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#f43f5e" />
          </mesh>
        </group>
      )}
    </group>
  );
}

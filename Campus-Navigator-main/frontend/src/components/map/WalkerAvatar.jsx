import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * 3D Walker / Runner Avatar
 * Represents the user navigating campus in real time.
 * Walks or runs along the computed 3D spline with animated limbs and camera tracking.
 */
export default function WalkerAvatar({
  curve,
  isPlaying = false,
  speedMode = 'walk', // 'walk' | 'run'
  progress = 0,
  onProgressChange,
  followCamera = true,
  steps = [],
  currentStepIndex = 0,
  onStepChange
}) {
  const groupRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const torsoRef = useRef();
  const beaconRef = useRef();

  const { camera } = useThree();
  const currentT = useRef(progress);
  const targetCamPos = useRef(new THREE.Vector3());
  const targetCamLook = useRef(new THREE.Vector3());
  const smoothLookTarget = useRef(null);
  const smoothTangent = useRef(new THREE.Vector3(0, 0, 1));
  const lastReportedTime = useRef(0);

  // Keep internal progress ref in sync when parent changes it externally
  useEffect(() => {
    currentT.current = progress;
  }, [progress]);

  useFrame((state, rawDelta) => {
    if (!curve) return;

    // Cap delta to avoid animation jumping on tab switch or lag spikes
    const delta = Math.min(rawDelta, 0.05);

    // Determine movement speed
    // Total curve length approximation:
    const curveLength = curve.getLength ? curve.getLength() : 100;
    // Walk speed ≈ 2.2 units/sec (1.4 m/s in scaled units); Run speed ≈ 5.5 units/sec (3.5 m/s)
    const worldSpeed = speedMode === 'run' ? 5.5 : 2.2;
    const tDelta = (worldSpeed / Math.max(10, curveLength)) * delta;

    if (isPlaying) {
      currentT.current = Math.min(1, currentT.current + tDelta);
      
      // Throttle React progress updates to ~10Hz (every 100ms) or when finished
      // This prevents triggering 60 React re-renders per second which causes severe stuttering!
      const now = state.clock.elapsedTime;
      if (onProgressChange && (now - lastReportedTime.current > 0.09 || currentT.current >= 1)) {
        lastReportedTime.current = now;
        onProgressChange(currentT.current);
      }
    }

    const t = currentT.current;
    const point = curve.getPointAt(Math.min(0.999, t));
    const rawTangent = curve.getTangentAt(Math.min(0.999, t)).normalize();

    // Smooth tangent to prevent sharp jarring camera snaps around 90-degree corners
    smoothTangent.current.lerp(rawTangent, 1 - Math.exp(-6.0 * delta));
    const tangent = smoothTangent.current;

    if (groupRef.current) {
      // Position avatar directly at the spline point
      groupRef.current.position.copy(point);

      // Orient avatar smoothly in movement direction
      const angle = Math.atan2(tangent.x, tangent.z);
      groupRef.current.rotation.y = angle;

      // Limb swing animations
      const swingFreq = speedMode === 'run' ? 14 : 7;
      const swingAmp = speedMode === 'run' ? 0.7 : 0.35;
      const isMoving = isPlaying && t < 0.999;

      if (isMoving) {
        const time = state.clock.elapsedTime * swingFreq;
        const swing = Math.sin(time) * swingAmp;

        if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
        if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.9;
        if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.9;

        // Lean torso forward when running
        if (torsoRef.current) {
          torsoRef.current.rotation.x = speedMode === 'run' ? 0.25 : 0.08;
          torsoRef.current.position.y = 0.55 + Math.abs(Math.sin(time)) * (speedMode === 'run' ? 0.04 : 0.015);
        }
      } else {
        // Idle breathing
        const idle = Math.sin(state.clock.elapsedTime * 2) * 0.02;
        if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
        if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
        if (leftArmRef.current) leftArmRef.current.rotation.x = 0;
        if (rightArmRef.current) rightArmRef.current.rotation.x = 0;
        if (torsoRef.current) {
          torsoRef.current.rotation.x = 0;
          torsoRef.current.position.y = 0.55 + idle;
        }
      }

      // Pulse beacon rings on ground
      if (beaconRef.current) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.15;
        beaconRef.current.scale.set(pulse, pulse, pulse);
      }
    }

    // Camera follow mode: smoothly lerps behind and above the avatar
    if (followCamera && groupRef.current) {
      const camOffsetDist = speedMode === 'run' ? 10.0 : 8.0;
      const camHeight = speedMode === 'run' ? 6.0 : 5.0;

      // Position camera behind the tangent vector
      const behindVector = tangent.clone().multiplyScalar(-camOffsetDist);
      targetCamPos.current.set(
        point.x + behindVector.x,
        point.y + camHeight,
        point.z + behindVector.z
      );

      // Smoothly look at avatar + slight forward lookahead
      const lookAhead = tangent.clone().multiplyScalar(2.0);
      targetCamLook.current.set(
        point.x + lookAhead.x,
        point.y + 1.0,
        point.z + lookAhead.z
      );

      // Smooth camera follow with frame-rate independent damping
      const lerpSpeed = 1 - Math.exp(-3.0 * delta);
      camera.position.lerp(targetCamPos.current, lerpSpeed);

      // Smooth lookAt using an intermediate target
      if (!smoothLookTarget.current) smoothLookTarget.current = targetCamLook.current.clone();
      smoothLookTarget.current.lerp(targetCamLook.current, lerpSpeed);
      camera.lookAt(smoothLookTarget.current);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Ground Ripple Beacon */}
      <group position={[0, 0.04, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.55, 32]} />
          <meshBasicMaterial color={speedMode === 'run' ? '#f59e0b' : '#3b82f6'} transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={beaconRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.75, 32]} />
          <meshBasicMaterial color={speedMode === 'run' ? '#f59e0b' : '#38bdf8'} transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
        {/* Direction arrow on ground */}
        <mesh position={[0, 0.01, 0.7]} rotation={[-Math.PI / 2, 0, Math.PI]}>
          <coneGeometry args={[0.2, 0.4, 3]} />
          <meshBasicMaterial color={speedMode === 'run' ? '#f59e0b' : '#60a5fa'} />
        </mesh>
      </group>

      {/* 3D Stylized Character Model */}
      <group position={[0, 0, 0]}>
        {/* Torso & Head */}
        <group ref={torsoRef} position={[0, 0.55, 0]}>
          {/* Torso / Jacket */}
          <mesh castShadow position={[0, 0, 0]}>
            <boxGeometry args={[0.36, 0.45, 0.22]} />
            <meshStandardMaterial 
              color={speedMode === 'run' ? '#f97316' : '#2563eb'} 
              roughness={0.4} 
              metalness={0.2}
            />
          </mesh>

          {/* Student Backpack */}
          <mesh position={[0, 0.02, -0.15]}>
            <boxGeometry args={[0.28, 0.35, 0.14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
          </mesh>

          {/* Head */}
          <mesh castShadow position={[0, 0.38, 0]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color="#fed7aa" roughness={0.5} />
          </mesh>

          {/* Cap / Visor */}
          <mesh position={[0, 0.46, 0.04]}>
            <cylinderGeometry args={[0.17, 0.17, 0.08, 16]} />
            <meshStandardMaterial color={speedMode === 'run' ? '#dc2626' : '#1e3a8a'} />
          </mesh>
          <mesh position={[0, 0.44, 0.16]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.22, 0.03, 0.14]} />
            <meshStandardMaterial color={speedMode === 'run' ? '#dc2626' : '#1e3a8a'} />
          </mesh>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[-0.23, 0.15, 0]}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.06, 0.28, 8, 8]} />
              <meshStandardMaterial color={speedMode === 'run' ? '#ea580c' : '#1d4ed8'} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.36, 0]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#fed7aa" />
            </mesh>
          </group>

          {/* Right Arm */}
          <group ref={rightArmRef} position={[0.23, 0.15, 0]}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.06, 0.28, 8, 8]} />
              <meshStandardMaterial color={speedMode === 'run' ? '#ea580c' : '#1d4ed8'} />
            </mesh>
            {/* Hand holding mini GPS locator device */}
            <mesh position={[0, -0.36, 0]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#fed7aa" />
            </mesh>
            <mesh position={[0, -0.38, 0.06]} rotation={[0.3, 0, 0]}>
              <boxGeometry args={[0.06, 0.09, 0.02]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        </group>

        {/* Pelvis / Shorts */}
        <mesh position={[0, 0.32, 0]}>
          <boxGeometry args={[0.34, 0.14, 0.22]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.1, 0.28, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <capsuleGeometry args={[0.065, 0.32, 8, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          {/* Shoe */}
          <mesh position={[0, -0.36, 0.05]}>
            <boxGeometry args={[0.09, 0.07, 0.18]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.1, 0.28, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <capsuleGeometry args={[0.065, 0.32, 8, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          {/* Shoe */}
          <mesh position={[0, -0.36, 0.05]}>
            <boxGeometry args={[0.09, 0.07, 0.18]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
        </group>

        {/* Overhead Floating Status Indicator */}
        <group position={[0, 1.4, 0]}>
          <mesh>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshBasicMaterial color={speedMode === 'run' ? '#f59e0b' : '#38bdf8'} />
          </mesh>
          <pointLight color={speedMode === 'run' ? '#f59e0b' : '#38bdf8'} intensity={1.5} distance={3} />
        </group>
      </group>
    </group>
  );
}

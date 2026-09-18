import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import {
  ROADS,
  PATHS,
  PARKING_AREAS,
  SPORTS_AREAS,
  GARDENS,
  COLORS
} from '../../data/campusData';

// ─── CAR PRESETS ─────────────────────────────────────────────────────────────
const CAR_COLORS = ['#ffffff', '#2563eb', '#dc2626', '#475569', '#e2e8f0', '#16a34a', '#d97706'];

function LowPolyCar({ position, rotation = 0, color = '#ffffff' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Car Body */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.28, 2.2]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Car Cabin */}
      <mesh position={[0, 0.44, -0.1]} castShadow>
        <boxGeometry args={[0.95, 0.24, 1.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Headlights */}
      <mesh position={[0.35, 0.24, 1.11]}>
        <boxGeometry args={[0.18, 0.08, 0.02]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[-0.35, 0.24, 1.11]}>
        <boxGeometry args={[0.18, 0.08, 0.02]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      {/* Taillights */}
      <mesh position={[0.35, 0.24, -1.11]}>
        <boxGeometry args={[0.18, 0.08, 0.02]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      <mesh position={[-0.35, 0.24, -1.11]}>
        <boxGeometry args={[0.18, 0.08, 0.02]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      {/* Wheels */}
      {[-0.58, 0.58].map((wx, i) =>
        [-0.65, 0.65].map((wz, j) => (
          <mesh key={`${i}-${j}`} position={[wx, 0.12, wz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 8]} />
            <meshStandardMaterial color="#111827" roughness={0.9} />
          </mesh>
        ))
      )}
    </group>
  );
}

// ─── STREETLAMP ──────────────────────────────────────────────────────────────
function StreetLamp({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Pole */}
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 2.8, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.6} />
      </mesh>
      {/* Arm */}
      <mesh position={[0.22, 2.76, 0]} rotation={[0, 0, -Math.PI / 12]} castShadow>
        <boxGeometry args={[0.45, 0.04, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.6} />
      </mesh>
      {/* Lamp Head */}
      <mesh position={[0.42, 2.7, 0]}>
        <boxGeometry args={[0.2, 0.06, 0.12]} />
        <meshStandardMaterial color="#475569" roughness={0.4} />
      </mesh>
      {/* Emissive Light Bulb */}
      <mesh position={[0.42, 2.66, 0]}>
        <boxGeometry args={[0.16, 0.02, 0.09]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
    </group>
  );
}

// ─── COURTYARD BENCH ─────────────────────────────────────────────────────────
function ParkBench({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Wooden Slats Seat */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.04, 0.4]} />
        <meshStandardMaterial color="#a16207" roughness={0.7} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.42, -0.18]} castShadow>
        <boxGeometry args={[1.2, 0.35, 0.04]} />
        <meshStandardMaterial color="#a16207" roughness={0.7} />
      </mesh>
      {/* Metal Legs */}
      {[-0.5, 0.5].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.11, 0]}>
          <boxGeometry args={[0.06, 0.22, 0.38]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// ─── PERGOLA (Inspired by Reference Image 4) ─────────────────────────────────
function CourtyardPergola({ position }) {
  const posts = [
    [-2.5, -1.8], [2.5, -1.8],
    [-2.5, 1.8], [2.5, 1.8]
  ];
  return (
    <group position={position}>
      {/* Stone Foundation Base */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[6.2, 0.06, 4.8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      {/* Wooden Columns */}
      {posts.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 1.4, pz]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 2.8, 0.2]} />
          <meshStandardMaterial color="#78350f" roughness={0.7} />
        </mesh>
      ))}
      {/* Main Beams */}
      <mesh position={[0, 2.8, -1.8]} castShadow>
        <boxGeometry args={[5.6, 0.16, 0.16]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.8, 1.8]} castShadow>
        <boxGeometry args={[5.6, 0.16, 0.16]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      {/* Cross Slats */}
      {[-2, -1.2, -0.4, 0.4, 1.2, 2].map((sx, idx) => (
        <mesh key={idx} position={[sx, 2.9, 0]} castShadow>
          <boxGeometry args={[0.1, 0.1, 4.2]} />
          <meshStandardMaterial color="#92400e" roughness={0.7} />
        </mesh>
      ))}
      {/* Benches under Pergola */}
      <ParkBench position={[-1.4, 0.06, 0]} rotation={Math.PI / 2} />
      <ParkBench position={[1.4, 0.06, 0]} rotation={-Math.PI / 2} />
      {/* Planter boxes */}
      <mesh position={[-2.5, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.45, 1.8]} />
        <meshStandardMaterial color="#64748b" roughness={0.8} />
      </mesh>
      <mesh position={[-2.5, 0.5, 0]}>
        <boxGeometry args={[0.5, 0.15, 1.7]} />
        <meshStandardMaterial color="#15803d" roughness={0.9} />
      </mesh>
      <mesh position={[2.5, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.45, 1.8]} />
        <meshStandardMaterial color="#64748b" roughness={0.8} />
      </mesh>
      <mesh position={[2.5, 0.5, 0]}>
        <boxGeometry args={[0.5, 0.15, 1.7]} />
        <meshStandardMaterial color="#15803d" roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function CampusGround({ zoomLevel = 'CAMPUS' }) {
  const showDetails = ['AREA', 'BUILDING', 'FLOOR', 'ROOM', 'INTERIOR'].includes(zoomLevel);

  // 1. Shared Materials
  const materials = useMemo(() => ({
    grass: new THREE.MeshStandardMaterial({ color: COLORS.grass || '#4d7c3d', roughness: 0.9 }),
    grassDark: new THREE.MeshStandardMaterial({ color: COLORS.grassDark || '#3f6732', roughness: 0.9 }),
    earth: new THREE.MeshStandardMaterial({ color: '#8a7e67', roughness: 1.0 }),
    road: new THREE.MeshStandardMaterial({ color: COLORS.road || '#4b5563', roughness: 0.8 }),
    curb: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 }),
    roadMark: new THREE.MeshBasicMaterial({ color: '#f8fafc' }),
    crosswalk: new THREE.MeshBasicMaterial({ color: '#f1f5f9' }),
    path: new THREE.MeshStandardMaterial({ color: COLORS.path || '#d1c7b7', roughness: 0.85 }),
    parking: new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.9 }),
    water: new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.1, metalness: 0.4 }),
    concrete: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.8 }),
    metal: new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.8, roughness: 0.3 }),
    flag: new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.6 }),
    white: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }),
    arch: new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.6 }),
    boundaryBrick: new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.8 }),
    boundaryCap: new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.6 }),
    flowerYellow: new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.7 }),
    flowerPink: new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.7 }),
    flowerRed: new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.7 }),
    track: new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.85 }),
  }), []);

  // 2. Base Ground Planes
  const baseGround = useMemo(() => (
    <group>
      {/* Outer Earth Area (Campus surrounds) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow material={materials.earth}>
        <planeGeometry args={[220, 220]} />
      </mesh>
      {/* Main Campus Greenery Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.5]} receiveShadow material={materials.grass}>
        <planeGeometry args={[75, 78]} />
      </mesh>
    </group>
  ), [materials]);

  // 3. Roads with Curbs and Markings
  const roads = useMemo(() => {
    const meshes = [];
    ROADS.forEach(road => {
      for (let i = 0; i < road.points.length - 1; i++) {
        const p1 = road.points[i];
        const p2 = road.points[i + 1];
        const dx = p2[0] - p1[0];
        const dz = p2[2] - p1[2];
        const dist = Math.hypot(dx, dz);
        const angle = -Math.atan2(dz, dx);
        const mx = (p1[0] + p2[0]) / 2;
        const mz = (p1[2] + p2[2]) / 2;

        // Asphalt Road Surface
        meshes.push(
          <mesh key={`road-${road.id}-${i}`} position={[mx, 0.02, mz]} rotation={[0, angle, 0]} receiveShadow material={materials.road}>
            <boxGeometry args={[dist, 0.02, road.width]} />
          </mesh>
        );

        // Concrete Curbs on both sides of the road
        const curbWidth = 0.2;
        const curbOffset = road.width / 2 + curbWidth / 2;
        meshes.push(
          <mesh key={`curb-l-${road.id}-${i}`} position={[mx - curbOffset * Math.sin(angle), 0.035, mz - curbOffset * Math.cos(angle)]} rotation={[0, angle, 0]} receiveShadow material={materials.curb}>
            <boxGeometry args={[dist, 0.05, curbWidth]} />
          </mesh>,
          <mesh key={`curb-r-${road.id}-${i}`} position={[mx + curbOffset * Math.sin(angle), 0.035, mz + curbOffset * Math.cos(angle)]} rotation={[0, angle, 0]} receiveShadow material={materials.curb}>
            <boxGeometry args={[dist, 0.05, curbWidth]} />
          </mesh>
        );

        // Dashed Lane Markings
        if (showDetails && dist > 3) {
          const numMarks = Math.floor(dist / 2.2);
          for (let j = 0; j < numMarks; j++) {
            const fraction = (j + 0.5) / numMarks;
            const px = p1[0] + dx * fraction;
            const pz = p1[2] + dz * fraction;
            meshes.push(
              <mesh key={`mark-${road.id}-${i}-${j}`} position={[px, 0.035, pz]} rotation={[0, angle, 0]} receiveShadow material={materials.roadMark}>
                <boxGeometry args={[1.0, 0.005, 0.12]} />
              </mesh>
            );
          }
        }
      }
    });

    // Crosswalks / Zebra Crossings
    const crosswalkLocations = [
      { pos: [0, 0.032, 28], rot: 0, w: 4.8, l: 2.0 },      // Near Main Gate
      { pos: [0, 0.032, 5], rot: 0, w: 4.8, l: 2.0 },       // Near Central Plaza
      { pos: [7, 0.032, 2], rot: Math.PI / 2, w: 3.8, l: 2.0 },  // Block 1 Crossing
      { pos: [-7, 0.032, 2], rot: Math.PI / 2, w: 3.8, l: 2.0 }, // Block 2 Crossing
    ];

    crosswalkLocations.forEach((cw, idx) => {
      meshes.push(
        <group key={`crosswalk-${idx}`} position={cw.pos} rotation={[0, cw.rot, 0]}>
          {[-1.8, -1.0, -0.2, 0.6, 1.4].map((stripeX, sIdx) => (
            <mesh key={sIdx} position={[stripeX, 0.003, 0]} receiveShadow material={materials.crosswalk}>
              <boxGeometry args={[0.45, 0.005, cw.l]} />
            </mesh>
          ))}
        </group>
      );
    });

    return <group>{meshes}</group>;
  }, [showDetails, materials]);

  // 4. Pedestrian Walkways
  const paths = useMemo(() => {
    const meshes = [];
    PATHS.forEach(path => {
      for (let i = 0; i < path.points.length - 1; i++) {
        const p1 = path.points[i];
        const p2 = path.points[i + 1];
        const dx = p2[0] - p1[0];
        const dz = p2[2] - p1[2];
        const dist = Math.hypot(dx, dz);
        const angle = -Math.atan2(dz, dx);
        const mx = (p1[0] + p2[0]) / 2;
        const mz = (p1[2] + p2[2]) / 2;

        meshes.push(
          <mesh key={`path-${path.id}-${i}`} position={[mx, 0.024, mz]} rotation={[0, angle, 0]} receiveShadow material={materials.path}>
            <boxGeometry args={[dist, 0.016, path.width]} />
          </mesh>
        );
      }
    });
    return <group>{meshes}</group>;
  }, [materials]);

  // 5. Parking Lots with Demarcated Bays & Stylized Mini Cars
  const parking = useMemo(() => (
    <group>
      {PARKING_AREAS.map((p, pIdx) => {
        const isEast = p.id.includes('east');
        return (
          <group key={p.id} position={[p.position[0], 0.02, p.position[2]]} rotation={[0, p.rotation || 0, 0]}>
            {/* Asphalt Bay */}
            <mesh receiveShadow material={materials.parking}>
              <boxGeometry args={[p.size[0], 0.02, p.size[1]]} />
            </mesh>
            {/* Concrete Curb border */}
            <mesh position={[0, 0.025, p.size[1] / 2 + 0.1]} receiveShadow material={materials.curb}>
              <boxGeometry args={[p.size[0] + 0.4, 0.04, 0.2]} />
            </mesh>
            <mesh position={[0, 0.025, -p.size[1] / 2 - 0.1]} receiveShadow material={materials.curb}>
              <boxGeometry args={[p.size[0] + 0.4, 0.04, 0.2]} />
            </mesh>

            {/* Stall Markings */}
            {Array.from({ length: p.stallCount }).map((_, i) => {
              const spacing = p.size[0] / p.stallCount;
              const x = -p.size[0] / 2 + spacing * (i + 0.5);
              return (
                <mesh key={i} position={[x, 0.015, 0]} receiveShadow material={materials.roadMark}>
                  <boxGeometry args={[0.06, 0.005, p.size[1] * 0.85]} />
                </mesh>
              );
            })}

            {/* Parked Cars in some stalls */}
            {showDetails && (
              <group position={[0, 0.02, 0]}>
                {[1, 3, 5, 8].map((stallIndex, cIdx) => {
                  const spacing = p.size[0] / p.stallCount;
                  const x = -p.size[0] / 2 + spacing * stallIndex;
                  const carColor = CAR_COLORS[(pIdx * 3 + cIdx) % CAR_COLORS.length];
                  return (
                    <LowPolyCar
                      key={cIdx}
                      position={[x, 0, 0]}
                      rotation={isEast ? 0 : Math.PI}
                      color={carColor}
                    />
                  );
                })}
              </group>
            )}
          </group>
        );
      })}
    </group>
  ), [showDetails, materials]);

  // 6. Central Memorial Plaza & Tiered Fountain
  const centralPlaza = useMemo(() => (
    <group position={[0, 0, 0]}>
      {/* Outer Plaza Stone Paving */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow material={materials.concrete}>
        <circleGeometry args={[6.8, 36]} />
      </mesh>
      {/* Decorative Outer Stone Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} receiveShadow material={materials.path}>
        <ringGeometry args={[5.2, 6.8, 36]} />
      </mesh>
      {/* Inner Circular Grass Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]} receiveShadow material={materials.grassDark}>
        <ringGeometry args={[2.5, 5.0, 36]} />
      </mesh>

      {/* Tier 1 Fountain Basin */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={materials.concrete}>
        <cylinderGeometry args={[2.2, 2.4, 0.5, 24]} />
      </mesh>
      <mesh position={[0, 0.51, 0]} receiveShadow material={materials.water}>
        <cylinderGeometry args={[2.0, 2.0, 0.04, 24]} />
      </mesh>

      {/* Tier 2 Fountain Pedestal */}
      <mesh position={[0, 0.75, 0]} castShadow material={materials.concrete}>
        <cylinderGeometry args={[0.9, 1.1, 0.5, 16]} />
      </mesh>
      <mesh position={[0, 1.01, 0]} receiveShadow material={materials.water}>
        <cylinderGeometry args={[0.8, 0.8, 0.04, 16]} />
      </mesh>

      {/* Flagpole & SIT Flag */}
      <group position={[0, 0, 3.8]}>
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow material={materials.concrete}>
          <boxGeometry args={[0.8, 0.3, 0.8]} />
        </mesh>
        <mesh position={[0, 2.5, 0]} castShadow material={materials.metal}>
          <cylinderGeometry args={[0.04, 0.06, 4.8, 8]} />
        </mesh>
        <mesh position={[0.42, 4.5, 0]} material={materials.flag}>
          <boxGeometry args={[0.8, 0.5, 0.03]} />
        </mesh>
      </group>

      {/* Courtyard Benches */}
      {showDetails && (
        <group>
          <ParkBench position={[-4.2, 0.03, -2.5]} rotation={Math.PI / 3} />
          <ParkBench position={[4.2, 0.03, -2.5]} rotation={-Math.PI / 3} />
          <ParkBench position={[-4.2, 0.03, 2.5]} rotation={2 * Math.PI / 3} />
          <ParkBench position={[4.2, 0.03, 2.5]} rotation={-2 * Math.PI / 3} />
        </group>
      )}
    </group>
  ), [showDetails, materials]);

  // 7. Main Entrance Gate & Security Kiosk
  const mainGate = useMemo(() => (
    <group position={[0, 0, 32]}>
      {/* Left Gate Column */}
      <mesh position={[-3.6, 1.8, 0]} castShadow receiveShadow material={materials.white}>
        <boxGeometry args={[1.0, 3.6, 1.0]} />
      </mesh>
      <mesh position={[-3.6, 3.7, 0]} castShadow material={materials.boundaryCap}>
        <boxGeometry args={[1.2, 0.2, 1.2]} />
      </mesh>

      {/* Right Gate Column */}
      <mesh position={[3.6, 1.8, 0]} castShadow receiveShadow material={materials.white}>
        <boxGeometry args={[1.0, 3.6, 1.0]} />
      </mesh>
      <mesh position={[3.6, 3.7, 0]} castShadow material={materials.boundaryCap}>
        <boxGeometry args={[1.2, 0.2, 1.2]} />
      </mesh>

      {/* Grand Archway Beam */}
      <mesh position={[0, 3.8, 0]} castShadow receiveShadow material={materials.arch}>
        <boxGeometry args={[8.4, 0.8, 1.0]} />
      </mesh>
      <Text
        position={[0, 3.8, 0.52]}
        fontSize={0.28}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        SAFFRONY INSTITUTE OF TECHNOLOGY
      </Text>

      {/* Security Guard Booth */}
      <group position={[5.2, 0, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow material={materials.white}>
          <boxGeometry args={[1.8, 2.4, 1.8]} />
        </mesh>
        {/* Glass Observation Window */}
        <mesh position={[-0.91, 1.3, 0]}>
          <boxGeometry args={[0.05, 0.8, 1.2]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.7} />
        </mesh>
        {/* Kiosk Overhang Roof */}
        <mesh position={[0, 2.45, 0]} castShadow material={materials.arch}>
          <boxGeometry args={[2.2, 0.15, 2.2]} />
        </mesh>
      </group>

      {/* Boom Barrier Gate Arm */}
      <group position={[-2.8, 0.6, 0]}>
        <mesh position={[0, 0, 0]} castShadow material={materials.white}>
          <cylinderGeometry args={[0.12, 0.12, 1.2, 8]} />
        </mesh>
        <mesh position={[1.4, 0.4, 0]} rotation={[0, 0, -0.08]}>
          <boxGeometry args={[2.8, 0.08, 0.08]} />
          <meshStandardMaterial color="#dc2626" roughness={0.6} />
        </mesh>
      </group>

      {/* Campus Directory Signboard */}
      <group position={[-5.2, 0, -2]}>
        <mesh position={[0, 0.9, 0]} castShadow material={materials.metal}>
          <boxGeometry args={[0.08, 1.8, 0.08]} />
        </mesh>
        <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 0.9, 1.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <Text
          position={[-0.06, 1.6, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          fontSize={0.12}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          CAMPUS DIRECTORY
        </Text>
      </group>
    </group>
  ), [materials]);

  // 8. Sports Complex & Athletic Ground
  const sportsGround = useMemo(() => (
    <group>
      {SPORTS_AREAS.map(sa => (
        <group key={sa.id} position={[sa.position[0], 0.02, sa.position[2]]}>
          {/* Main Turf Field */}
          <mesh receiveShadow material={materials.grassDark}>
            <boxGeometry args={[sa.size[0], 0.02, sa.size[1]]} />
          </mesh>
          {/* Oval Running Track */}
          <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={materials.track}>
            <ringGeometry args={[4.8, 6.2, 36]} />
          </mesh>
          {/* Running Track White Lane Lines */}
          <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.white}>
            <ringGeometry args={[5.45, 5.52, 36]} />
          </mesh>

          {/* Football / Soccer Goal Posts */}
          {showDetails && (
            <group>
              {/* North Goal Post */}
              <group position={[0, 0, -sa.size[1] / 2 + 1.2]}>
                <mesh position={[-1.2, 0.8, 0]} castShadow material={materials.white}><cylinderGeometry args={[0.03, 0.03, 1.6, 6]} /></mesh>
                <mesh position={[1.2, 0.8, 0]} castShadow material={materials.white}><cylinderGeometry args={[0.03, 0.03, 1.6, 6]} /></mesh>
                <mesh position={[0, 1.6, 0]} castShadow material={materials.white}><boxGeometry args={[2.4, 0.06, 0.06]} /></mesh>
              </group>
              {/* South Goal Post */}
              <group position={[0, 0, sa.size[1] / 2 - 1.2]}>
                <mesh position={[-1.2, 0.8, 0]} castShadow material={materials.white}><cylinderGeometry args={[0.03, 0.03, 1.6, 6]} /></mesh>
                <mesh position={[1.2, 0.8, 0]} castShadow material={materials.white}><cylinderGeometry args={[0.03, 0.03, 1.6, 6]} /></mesh>
                <mesh position={[0, 1.6, 0]} castShadow material={materials.white}><boxGeometry args={[2.4, 0.06, 0.06]} /></mesh>
              </group>
            </group>
          )}
        </group>
      ))}
    </group>
  ), [showDetails, materials]);

  // 9. Gardens, Lawns & Flower Beds
  const gardens = useMemo(() => (
    <group>
      {GARDENS.filter(g => g.id !== 'central-roundabout').map(g => (
        <group key={g.id} position={[g.position[0], 0.018, g.position[2]]}>
          {/* Garden Grass Pad */}
          <mesh receiveShadow material={materials.grassDark}>
            <boxGeometry args={[g.size[0], 0.02, g.size[1]]} />
          </mesh>

          {/* Decorative Flower Beds */}
          {showDetails && (
            <group position={[0, 0.02, 0]}>
              <mesh position={[-g.size[0] / 3, 0.04, -g.size[1] / 3]} material={materials.flowerYellow} castShadow><boxGeometry args={[0.9, 0.08, 0.9]} /></mesh>
              <mesh position={[g.size[0] / 3, 0.04, g.size[1] / 3]} material={materials.flowerPink} castShadow><boxGeometry args={[0.9, 0.08, 0.9]} /></mesh>
              <mesh position={[-g.size[0] / 3, 0.04, g.size[1] / 3]} material={materials.flowerRed} castShadow><boxGeometry args={[0.9, 0.08, 0.9]} /></mesh>
              <mesh position={[g.size[0] / 3, 0.04, -g.size[1] / 3]} material={materials.flowerYellow} castShadow><boxGeometry args={[0.9, 0.08, 0.9]} /></mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  ), [showDetails, materials]);

  // 10. Courtyard Pergola & Seating Plaza (North of Central Fountain)
  const courtyardPergola = useMemo(() => (
    <CourtyardPergola position={[0, 0.02, -7.5]} />
  ), []);

  // 11. Streetlamps Flanking Palm Avenue and Central Courtyard
  const streetlamps = useMemo(() => {
    if (!showDetails) return null;
    const lampPositions = [
      { pos: [-3.2, 0, 26], rot: 0 },
      { pos: [3.2, 0, 26], rot: Math.PI },
      { pos: [-3.2, 0, 16], rot: 0 },
      { pos: [3.2, 0, 16], rot: Math.PI },
      { pos: [-3.2, 0, 6], rot: 0 },
      { pos: [3.2, 0, 6], rot: Math.PI },
      { pos: [-5.0, 0, -2], rot: Math.PI / 2 },
      { pos: [5.0, 0, -2], rot: -Math.PI / 2 },
      { pos: [-5.0, 0, -12], rot: Math.PI / 2 },
      { pos: [5.0, 0, -12], rot: -Math.PI / 2 },
    ];
    return (
      <group>
        {lampPositions.map((lp, idx) => (
          <StreetLamp key={idx} position={lp.pos} rotation={lp.rot} />
        ))}
      </group>
    );
  }, [showDetails]);

  // 12. Perimeter Boundary Wall (Aligned with Main Gate at z = 32)
  const boundary = useMemo(() => {
    const wallH = 1.0;
    const wallT = 0.35;
    const capH = 0.08;
    const capT = 0.42;

    const northZ = -36;
    const southZ = 32;
    const eastX = 36;
    const westX = -36;
    const lengthZ = southZ - northZ; // 68m
    const centerZ = (southZ + northZ) / 2; // -2m

    return (
      <group>
        {/* North Perimeter Wall */}
        <group position={[0, wallH / 2, northZ]}>
          <mesh receiveShadow castShadow material={materials.boundaryBrick}>
            <boxGeometry args={[72, wallH, wallT]} />
          </mesh>
          <mesh position={[0, wallH / 2 + capH / 2, 0]} material={materials.boundaryCap}>
            <boxGeometry args={[72, capH, capT]} />
          </mesh>
        </group>

        {/* East Perimeter Wall */}
        <group position={[eastX, wallH / 2, centerZ]}>
          <mesh receiveShadow castShadow material={materials.boundaryBrick}>
            <boxGeometry args={[wallT, wallH, lengthZ]} />
          </mesh>
          <mesh position={[0, wallH / 2 + capH / 2, 0]} material={materials.boundaryCap}>
            <boxGeometry args={[capT, capH, lengthZ]} />
          </mesh>
        </group>

        {/* West Perimeter Wall */}
        <group position={[westX, wallH / 2, centerZ]}>
          <mesh receiveShadow castShadow material={materials.boundaryBrick}>
            <boxGeometry args={[wallT, wallH, lengthZ]} />
          </mesh>
          <mesh position={[0, wallH / 2 + capH / 2, 0]} material={materials.boundaryCap}>
            <boxGeometry args={[capT, capH, lengthZ]} />
          </mesh>
        </group>

        {/* South Perimeter Wall - West of Gate */}
        <group position={[-19.8, wallH / 2, southZ]}>
          <mesh receiveShadow castShadow material={materials.boundaryBrick}>
            <boxGeometry args={[32.4, wallH, wallT]} />
          </mesh>
          <mesh position={[0, wallH / 2 + capH / 2, 0]} material={materials.boundaryCap}>
            <boxGeometry args={[32.4, capH, capT]} />
          </mesh>
        </group>

        {/* South Perimeter Wall - East of Gate */}
        <group position={[19.8, wallH / 2, southZ]}>
          <mesh receiveShadow castShadow material={materials.boundaryBrick}>
            <boxGeometry args={[32.4, wallH, wallT]} />
          </mesh>
          <mesh position={[0, wallH / 2 + capH / 2, 0]} material={materials.boundaryCap}>
            <boxGeometry args={[32.4, capH, capT]} />
          </mesh>
        </group>
      </group>
    );
  }, [materials]);

  return (
    <group>
      {baseGround}
      {roads}
      {paths}
      {parking}
      {centralPlaza}
      {courtyardPergola}
      {mainGate}
      {sportsGround}
      {gardens}
      {streetlamps}
      {boundary}
    </group>
  );
}

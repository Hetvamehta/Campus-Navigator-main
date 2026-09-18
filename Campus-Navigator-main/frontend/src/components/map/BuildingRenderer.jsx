import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Text, Billboard, Line } from '@react-three/drei';
import { COLORS } from '../../data/campusData';

// ─── SHARED MATERIALS CACHE ───────────────────────────────────────────────────

const SharedMaterials = {
  windowDark: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.2, metalness: 0.8 }),
  windowLit: new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#eab308', emissiveIntensity: 0.35, roughness: 0.2 }),
  glassCurtain: new THREE.MeshStandardMaterial({ color: '#93c5fd', roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.65 }),
  skylightGlass: new THREE.MeshStandardMaterial({ color: '#7dd3fc', roughness: 0.05, metalness: 0.95, transparent: true, opacity: 0.75 }),
  stoneTrim: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 }),
  stoneBeige: new THREE.MeshStandardMaterial({ color: '#e2d9cc', roughness: 0.9 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5, metalness: 0.8 }),
  chromeSteel: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.25, metalness: 0.9 }),
  brass: new THREE.MeshStandardMaterial({ color: '#d4af37', roughness: 0.3, metalness: 0.7 }),
  bronzeRib: new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.5, metalness: 0.6 }),
  copperVault: new THREE.MeshStandardMaterial({ color: '#5e8174', roughness: 0.6, metalness: 0.3 }),
  terracottaTile: new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.85 }),
  timberWood: new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 }),
  concreteGrey: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.95 }),
  plinthGrey: new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.9 }),
  waterTankBlue: new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4, metalness: 0.3 }),
  solarPanel: new THREE.MeshStandardMaterial({ color: '#091e3a', roughness: 0.15, metalness: 0.9 }),
  solarFrame: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5, metalness: 0.8 }),
  hazardStripes: new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.7 }),
  shutterMetal: new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.6, metalness: 0.5 }),
  roofGravel: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.95 }),
  foliageGreen: new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.9 }),
  patioPaver: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 }),
  umbrellaRed: new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.7 }),
  umbrellaBlue: new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.7 }),
  umbrellaGreen: new THREE.MeshStandardMaterial({ color: '#059669', roughness: 0.7 }),
  outline: new THREE.MeshBasicMaterial({ color: '#fbbf24', wireframe: true, transparent: true, opacity: 0.5 }),
  roomWall: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.8 }),
  corridorFloor: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.8 }),
  beaconRed: new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 1.0, roughness: 0.2 }),
};

const buildingMaterialsCache = new Map();
function getBuildingMaterials(colorsKey) {
  if (buildingMaterialsCache.has(colorsKey)) {
    return buildingMaterialsCache.get(colorsKey);
  }
  const c = COLORS[colorsKey] || COLORS.block1;
  const mats = {
    base: new THREE.MeshStandardMaterial({ color: c.base, roughness: 0.85 }),
    accent: new THREE.MeshStandardMaterial({ color: c.accent, roughness: 0.7 }),
    trim: new THREE.MeshStandardMaterial({ color: c.trim, roughness: 0.6 }),
    roof: new THREE.MeshStandardMaterial({ color: c.roof, roughness: 0.85 }),
    stone: new THREE.MeshStandardMaterial({ color: c.stone || '#e2d9cc', roughness: 0.9 }),
    steel: new THREE.MeshStandardMaterial({ color: c.steel || '#334155', roughness: 0.5, metalness: 0.7 }),
    column: new THREE.MeshStandardMaterial({ color: c.column || '#f8fafc', roughness: 0.85 }),
  };
  buildingMaterialsCache.set(colorsKey, mats);
  return mats;
}

// ─── SHARED SUB-COMPONENTS ────────────────────────────────────────────────────

/**
 * Building label rendered as an oriented billboard above the structure.
 */
function BuildingLabel({ name, subtitle, position, zoomLevel }) {
  if (zoomLevel === 'FLOOR' || zoomLevel === 'ROOM' || zoomLevel === 'INTERIOR') return null;
  const scale = zoomLevel === 'CAMPUS' ? 1.4 : 1.0;

  return (
    <Billboard position={position}>
      <group position={[0, 0, 0]}>
        <Line points={[[0, 0, 0], [0, -1.8, 0]]} color="#1a3a5c" lineWidth={1} />
        <Text
          position={[0, 0.4, 0]}
          fontSize={0.55 * scale}
          color="#1a3a5c"
          fontWeight="bold"
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.025}
          outlineColor="#ffffff"
        >
          {name.toUpperCase()}
        </Text>
        {zoomLevel === 'AREA' && subtitle && (
          <Text
            position={[0, 0.05, 0]}
            fontSize={0.28 * scale}
            color="#334155"
            anchorX="center"
            anchorY="top"
            outlineWidth={0.015}
            outlineColor="#ffffff"
          >
            {subtitle}
          </Text>
        )}
      </group>
    </Billboard>
  );
}

/**
 * Procedural multi-pane window with stone sill and lintel.
 */
function FramedWindow({ width, height, position, rotation, hasStoneFraming = true }) {
  const depth = 0.08;
  return (
    <group position={position} rotation={rotation}>
      {/* Recessed Glass Pane */}
      <mesh position={[0, 0, -depth / 2]}>
        <boxGeometry args={[width, height, depth]} />
        <primitive object={SharedMaterials.windowDark} attach="material" />
      </mesh>
      {/* Stone Sill (Bottom) */}
      {hasStoneFraming && (
        <mesh position={[0, -height / 2 - 0.04, 0.02]}>
          <boxGeometry args={[width + 0.15, 0.08, 0.14]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>
      )}
      {/* Stone Lintel (Top) */}
      {hasStoneFraming && (
        <mesh position={[0, height / 2 + 0.05, 0.02]}>
          <boxGeometry args={[width + 0.15, 0.1, 0.14]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>
      )}
    </group>
  );
}

/**
 * Floor cutaway view when user clicks a floor to inspect rooms inside.
 */
function FloorPlan({ building, rooms, onSelectRoom, selectedRoomId }) {
  if (!rooms || rooms.length === 0) return null;

  return (
    <group>
      {/* Central Corridor Floor Strip */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.02, building.dimensions.depth - 0.4]} />
        <primitive object={SharedMaterials.corridorFloor} attach="material" />
      </mesh>

      {/* Rooms with Partitions & Interactive Floor Tiles */}
      {rooms.map((room) => {
        const localX = room.position[0] - building.position[0];
        const localZ = room.position[2] - building.position[2];
        const roomW = room.size.width;
        const roomD = room.size.depth;
        const isSelectedRoom = selectedRoomId === room.id || selectedRoomId === room.roomNumber;

        let floorColor = '#dcfce7'; // Available = Green
        if (room.status === 'Occupied') {
          floorColor = '#fee2e2'; // Occupied = Red
        } else if (room.status === 'Event') {
          floorColor = '#dbeafe'; // Event = Blue
        }

        return (
          <group
            key={room.id}
            position={[localX, 0, localZ]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectRoom(room);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Interactive Room Floor Tile */}
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <boxGeometry args={[roomW - 0.1, 0.03, roomD - 0.1]} />
              <meshStandardMaterial color={floorColor} roughness={0.6} />
            </mesh>

            {/* Selection Highlight Wireframe */}
            {isSelectedRoom && (
              <mesh position={[0, 0.04, 0]}>
                <boxGeometry args={[roomW, 0.06, roomD]} />
                <primitive object={SharedMaterials.outline} attach="material" />
              </mesh>
            )}

            {/* Partition Walls with Doorway Opening */}
            <group position={[0, 0.25, 0]}>
              {/* North Partition Wall */}
              <mesh position={[0, 0, (roomD - 0.1) / 2]} castShadow receiveShadow>
                <boxGeometry args={[roomW - 0.1, 0.45, 0.08]} />
                <primitive object={SharedMaterials.roomWall} attach="material" />
              </mesh>
              {/* South Partition Wall */}
              <mesh position={[0, 0, -(roomD - 0.1) / 2]} castShadow receiveShadow>
                <boxGeometry args={[roomW - 0.1, 0.45, 0.08]} />
                <primitive object={SharedMaterials.roomWall} attach="material" />
              </mesh>
              {/* Outer Facade Wall */}
              <mesh
                position={[room.side === 'west' ? -(roomW - 0.1) / 2 : (roomW - 0.1) / 2, 0, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.08, 0.45, roomD - 0.1]} />
                <primitive object={SharedMaterials.roomWall} attach="material" />
              </mesh>
              {/* Corridor Wall with Central Doorway */}
              <mesh
                position={[room.side === 'west' ? (roomW - 0.1) / 2 : -(roomW - 0.1) / 2, 0, (roomD - 0.1) * 0.32]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.08, 0.45, (roomD - 0.1) * 0.36]} />
                <primitive object={SharedMaterials.roomWall} attach="material" />
              </mesh>
              <mesh
                position={[room.side === 'west' ? (roomW - 0.1) / 2 : -(roomW - 0.1) / 2, 0, -(roomD - 0.1) * 0.32]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.08, 0.45, (roomD - 0.1) * 0.36]} />
                <primitive object={SharedMaterials.roomWall} attach="material" />
              </mesh>
            </group>

            {/* Floating Room Tag Billboard */}
            <Billboard position={[0, 0.65, 0]}>
              <Text
                fontSize={0.32}
                color={isSelectedRoom ? '#1d4ed8' : '#0f172a'}
                fontWeight="bold"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.03}
                outlineColor="#ffffff"
              >
                {room.roomNumber}
              </Text>
            </Billboard>
          </group>
        );
      })}
    </group>
  );
}

// ─── 1. BLOCK 1: COLLEGIATE BRICK & ARCHED PORTICO ───────────────────────────

function Block1Renderer({ building, mats, isSelected, selectedFloor, cutawayRooms, onSelectRoom, selectedRoomId }) {
  const { width, depth, floorHeight } = building.dimensions;
  const isCutaway = isSelected && Boolean(selectedFloor);
  const selectedFloorIndex = selectedFloor ? building.floorNames.indexOf(selectedFloor) : -1;

  // Quoin positions at 4 corners
  const quoins = useMemo(() => {
    const list = [];
    const corners = [
      [width / 2, depth / 2],
      [-width / 2, depth / 2],
      [width / 2, -depth / 2],
      [-width / 2, -depth / 2],
    ];
    for (let f = 0; f < building.floors; f++) {
      for (let q = 0; q < 4; q++) {
        const y = f * floorHeight + 0.2 + (q + 0.5) * (floorHeight / 4);
        corners.forEach(([cx, cz], ci) => {
          const sx = (q % 2 === 0 ? 0.35 : 0.22) * Math.sign(cx);
          const sz = (q % 2 === 0 ? 0.22 : 0.35) * Math.sign(cz);
          list.push({ key: `q-${f}-${q}-${ci}`, pos: [cx - sx / 2, y, cz - sz / 2], args: [Math.abs(sx), 0.22, Math.abs(sz)] });
        });
      }
    }
    return list;
  }, [width, depth, floorHeight, building.floors]);

  return (
    <group>
      {/* Plinth */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.6, 0.2, depth + 0.6]} />
        <primitive object={SharedMaterials.plinthGrey} attach="material" />
      </mesh>

      {/* Floors */}
      {Array.from({ length: building.floors }).map((_, fIndex) => {
        const fName = building.floorNames[fIndex];
        const isActiveFloor = isCutaway && selectedFloor === fName;
        const isUpperFloor = isCutaway && fIndex > selectedFloorIndex;
        const isLowerFloor = isCutaway && fIndex < selectedFloorIndex;

        if (isUpperFloor) return null;

        const yBase = fIndex * floorHeight + 0.2;

        if (isActiveFloor) {
          return (
            <group key={fIndex} position={[0, yBase, 0]}>
              {/* Floor Slab */}
              <mesh position={[0, 0.08, 0]} receiveShadow>
                <boxGeometry args={[width, 0.16, depth]} />
                <primitive object={mats.trim} attach="material" />
              </mesh>
              {/* Low Perimeter Walls */}
              <group position={[0, 0.16, 0]}>
                <mesh position={[0, 0.3, -depth / 2 + 0.1]} castShadow receiveShadow>
                  <boxGeometry args={[width, 0.6, 0.2]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
                <mesh position={[0, 0.3, depth / 2 - 0.1]} castShadow receiveShadow>
                  <boxGeometry args={[width, 0.6, 0.2]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
                <mesh position={[-width / 2 + 0.1, 0.3, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.2, 0.6, depth]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
                <mesh position={[width / 2 - 0.1, 0.3, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.2, 0.6, depth]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
              </group>
              {/* Room Layout */}
              <group position={[0, 0.16, 0]}>
                <FloorPlan
                  building={building}
                  rooms={cutawayRooms}
                  onSelectRoom={onSelectRoom}
                  selectedRoomId={selectedRoomId}
                />
              </group>
            </group>
          );
        }

        // Solid floor
        return (
          <group key={fIndex} position={[0, yBase, 0]}>
            {/* Red brick wall body */}
            <mesh position={[0, floorHeight / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[width, floorHeight - 0.02, depth]} />
              <primitive object={mats.base} attach="material" />
            </mesh>

            {/* Stone Floor Stringcourse band */}
            <mesh position={[0, floorHeight - 0.05, 0]}>
              <boxGeometry args={[width + 0.18, 0.12, depth + 0.18]} />
              <primitive object={SharedMaterials.stoneTrim} attach="material" />
            </mesh>

            {/* Multi-pane Windows on Exterior (East and West Facades) */}
            {!isLowerFloor && (
              <>
                {/* East Facade Windows (5 bays) */}
                {[-6.5, -3.2, 0, 3.2, 6.5].map((z, idx) => (
                  <FramedWindow
                    key={`e-${idx}`}
                    width={1.4}
                    height={1.1}
                    position={[width / 2 + 0.02, floorHeight / 2, z]}
                    rotation={[0, Math.PI / 2, 0]}
                  />
                ))}
                {/* West Facade Windows (Courtyard side - avoid entrance on ground floor) */}
                {[-6.5, -3.2, 3.2, 6.5].map((z, idx) => (
                  <FramedWindow
                    key={`w-${idx}`}
                    width={1.4}
                    height={1.1}
                    position={[-width / 2 - 0.02, floorHeight / 2, z]}
                    rotation={[0, -Math.PI / 2, 0]}
                  />
                ))}
                {/* Upper floor center window on west */}
                {fIndex > 0 && (
                  <FramedWindow
                    width={1.8}
                    height={1.2}
                    position={[-width / 2 - 0.02, floorHeight / 2, 0]}
                    rotation={[0, -Math.PI / 2, 0]}
                  />
                )}
                {/* North & South End Windows */}
                {[-2.5, 2.5].map((x, idx) => (
                  <React.Fragment key={`end-${idx}`}>
                    <FramedWindow
                      width={1.3}
                      height={1.1}
                      position={[x, floorHeight / 2, depth / 2 + 0.02]}
                      rotation={[0, 0, 0]}
                    />
                    <FramedWindow
                      width={1.3}
                      height={1.1}
                      position={[x, floorHeight / 2, -depth / 2 - 0.02]}
                      rotation={[0, Math.PI, 0]}
                    />
                  </React.Fragment>
                ))}
              </>
            )}
          </group>
        );
      })}

      {/* Decorative Stone Quoins (Only when not in cutaway) */}
      {!isCutaway &&
        quoins.map((q) => (
          <mesh key={q.key} position={q.pos}>
            <boxGeometry args={q.args} />
            <primitive object={SharedMaterials.stoneBeige} attach="material" />
          </mesh>
        ))}

      {/* Classical Arched Entrance Portico (West Facade) */}
      {(!isCutaway || selectedFloor === 'Ground Floor') && (
        <group position={[-width / 2, 0.2, 0]}>
          {/* Stepped Plinth Approach */}
          <mesh position={[-0.8, 0.05, 0]}>
            <boxGeometry args={[1.6, 0.1, 4.4]} />
            <primitive object={SharedMaterials.stoneTrim} attach="material" />
          </mesh>
          <mesh position={[-0.5, 0.15, 0]}>
            <boxGeometry args={[1.0, 0.1, 3.8]} />
            <primitive object={SharedMaterials.stoneTrim} attach="material" />
          </mesh>

          {/* Classical Portico Stone Columns */}
          {[-1.5, 1.5].map((z, idx) => (
            <group key={`col-${idx}`} position={[-1.2, 1.3, z]}>
              <mesh position={[0, -1.15, 0]}>
                <boxGeometry args={[0.42, 0.3, 0.42]} />
                <primitive object={SharedMaterials.stoneTrim} attach="material" />
              </mesh>
              <mesh position={[0, 0, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.18, 2.0, 16]} />
                <primitive object={SharedMaterials.stoneTrim} attach="material" />
              </mesh>
              <mesh position={[0, 1.15, 0]}>
                <boxGeometry args={[0.42, 0.3, 0.42]} />
                <primitive object={SharedMaterials.stoneTrim} attach="material" />
              </mesh>
            </group>
          ))}

          {/* Classical Entablature & Arched Canopy */}
          <mesh position={[-0.6, 2.7, 0]} castShadow>
            <boxGeometry args={[1.6, 0.35, 3.8]} />
            <primitive object={SharedMaterials.stoneTrim} attach="material" />
          </mesh>
          {/* Classical Triangular Pediment Roof */}
          <mesh position={[-0.6, 3.0, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[1.4, 0.25, 3.4]} />
            <primitive object={mats.roof} attach="material" />
          </mesh>

          {/* Recessed Main Entrance Doors */}
          <mesh position={[0.02, 1.0, 0]}>
            <boxGeometry args={[0.08, 2.0, 2.2]} />
            <primitive object={SharedMaterials.windowDark} attach="material" />
          </mesh>
          {/* Door Brass Handles */}
          <mesh position={[-0.05, 1.0, 0.2]}>
            <boxGeometry args={[0.06, 0.35, 0.04]} />
            <primitive object={SharedMaterials.brass} attach="material" />
          </mesh>
          <mesh position={[-0.05, 1.0, -0.2]}>
            <boxGeometry args={[0.06, 0.35, 0.04]} />
            <primitive object={SharedMaterials.brass} attach="material" />
          </mesh>
        </group>
      )}

      {/* Roof Architecture: Castellated Parapet & Rooftop Utilities */}
      {!isCutaway && (
        <group position={[0, building.floors * floorHeight + 0.2, 0]}>
          {/* Main Roof Deck */}
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[width, 0.1, depth]} />
            <primitive object={SharedMaterials.roofGravel} attach="material" />
          </mesh>

          {/* Continuous Lower Parapet Wall */}
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[width + 0.1, 0.34, depth + 0.1]} />
            <primitive object={mats.base} attach="material" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[width + 0.16, 0.06, depth + 0.16]} />
            <primitive object={SharedMaterials.stoneTrim} attach="material" />
          </mesh>

          {/* Castellated Crenellations (Merlons along the roof edge) */}
          {[-width / 2 + 0.5, width / 2 - 0.5].map((x, xi) =>
            [-8, -5.6, -3.2, -0.8, 1.6, 4.0, 6.4, 8.8].map((z, zi) => (
              <mesh key={`c-side-${xi}-${zi}`} position={[x, 0.55, z]}>
                <boxGeometry args={[0.22, 0.25, 0.8]} />
                <primitive object={SharedMaterials.stoneTrim} attach="material" />
              </mesh>
            ))
          )}
          {[-depth / 2 + 0.5, depth / 2 - 0.5].map((z, zi) =>
            [-4.5, -2.5, -0.5, 1.5, 3.5].map((x, xi) => (
              <mesh key={`c-end-${zi}-${xi}`} position={[x, 0.55, z]}>
                <boxGeometry args={[0.8, 0.25, 0.22]} />
                <primitive object={SharedMaterials.stoneTrim} attach="material" />
              </mesh>
            ))
          )}

          {/* Stairhead Penthouse */}
          <group position={[2.5, 1.1, -4.5]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.2, 2.0, 3.4]} />
              <primitive object={mats.base} attach="material" />
            </mesh>
            <mesh position={[0, 1.05, 0]}>
              <boxGeometry args={[3.4, 0.1, 3.6]} />
              <primitive object={SharedMaterials.stoneTrim} attach="material" />
            </mesh>
            {/* Penthouse Steel Door */}
            <mesh position={[-1.61, -0.1, 0]}>
              <boxGeometry args={[0.04, 1.6, 0.9]} />
              <primitive object={SharedMaterials.darkSteel} attach="material" />
            </mesh>
          </group>

          {/* Dual Rooftop HVAC Chillers */}
          {[-3.5, 3.5].map((z, idx) => (
            <group key={`hvac-${idx}`} position={[-2.8, 0.7, z]}>
              <mesh castShadow>
                <boxGeometry args={[2.4, 1.1, 1.8]} />
                <primitive object={SharedMaterials.chromeSteel} attach="material" />
              </mesh>
              {/* Exhaust Fans on top */}
              <mesh position={[-0.5, 0.6, 0]} rotation={[0, 0, 0]}>
                <cylinderGeometry args={[0.4, 0.45, 0.2, 16]} />
                <primitive object={SharedMaterials.darkSteel} attach="material" />
              </mesh>
              <mesh position={[0.5, 0.6, 0]} rotation={[0, 0, 0]}>
                <cylinderGeometry args={[0.4, 0.45, 0.2, 16]} />
                <primitive object={SharedMaterials.darkSteel} attach="material" />
              </mesh>
            </group>
          ))}

          {/* Communications Mast & Beacon */}
          <group position={[2.5, 2.1, -4.5]}>
            <mesh position={[0, 1.8, 0]}>
              <cylinderGeometry args={[0.04, 0.06, 3.6, 8]} />
              <primitive object={SharedMaterials.chromeSteel} attach="material" />
            </mesh>
            <mesh position={[0, 3.65, 0]}>
              <sphereGeometry args={[0.12, 12, 12]} />
              <primitive object={SharedMaterials.beaconRed} attach="material" />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}

// ─── 2. BLOCK 2: ENGINEERING TERRACOTTA & WORKSHOPS ───────────────────────────

function Block2Renderer({ building, mats, isSelected, selectedFloor, cutawayRooms, onSelectRoom, selectedRoomId }) {
  const { width, depth, floorHeight } = building.dimensions;
  const isCutaway = isSelected && Boolean(selectedFloor);
  const selectedFloorIndex = selectedFloor ? building.floorNames.indexOf(selectedFloor) : -1;

  // Concrete vertical pilaster positions
  const pilasters = useMemo(() => {
    const list = [];
    const zCoords = [-8.0, -4.8, -1.6, 1.6, 4.8, 8.0];
    zCoords.forEach((z, i) => {
      list.push({ key: `p-east-${i}`, pos: [width / 2 + 0.12, (building.floors * floorHeight) / 2 + 0.2, z] });
      list.push({ key: `p-west-${i}`, pos: [-width / 2 - 0.12, (building.floors * floorHeight) / 2 + 0.2, z] });
    });
    return list;
  }, [width, building.floors, floorHeight]);

  return (
    <group>
      {/* Plinth */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.6, 0.2, depth + 0.6]} />
        <primitive object={SharedMaterials.plinthGrey} attach="material" />
      </mesh>

      {/* Floors */}
      {Array.from({ length: building.floors }).map((_, fIndex) => {
        const fName = building.floorNames[fIndex];
        const isActiveFloor = isCutaway && selectedFloor === fName;
        const isUpperFloor = isCutaway && fIndex > selectedFloorIndex;
        const isLowerFloor = isCutaway && fIndex < selectedFloorIndex;

        if (isUpperFloor) return null;

        const yBase = fIndex * floorHeight + 0.2;

        if (isActiveFloor) {
          return (
            <group key={fIndex} position={[0, yBase, 0]}>
              <mesh position={[0, 0.08, 0]} receiveShadow>
                <boxGeometry args={[width, 0.16, depth]} />
                <primitive object={mats.trim} attach="material" />
              </mesh>
              <group position={[0, 0.16, 0]}>
                <mesh position={[0, 0.3, -depth / 2 + 0.1]} castShadow receiveShadow>
                  <boxGeometry args={[width, 0.6, 0.2]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
                <mesh position={[0, 0.3, depth / 2 - 0.1]} castShadow receiveShadow>
                  <boxGeometry args={[width, 0.6, 0.2]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
                <mesh position={[-width / 2 + 0.1, 0.3, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.2, 0.6, depth]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
                <mesh position={[width / 2 - 0.1, 0.3, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.2, 0.6, depth]} />
                  <primitive object={mats.base} attach="material" />
                </mesh>
              </group>
              <group position={[0, 0.16, 0]}>
                <FloorPlan
                  building={building}
                  rooms={cutawayRooms}
                  onSelectRoom={onSelectRoom}
                  selectedRoomId={selectedRoomId}
                />
              </group>
            </group>
          );
        }

        return (
          <group key={fIndex} position={[0, yBase, 0]}>
            {/* Terracotta Brick Wall */}
            <mesh position={[0, floorHeight / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[width, floorHeight - 0.02, depth]} />
              <primitive object={mats.base} attach="material" />
            </mesh>

            {/* Industrial Steel Floor Line */}
            <mesh position={[0, floorHeight - 0.04, 0]}>
              <boxGeometry args={[width + 0.12, 0.08, depth + 0.12]} />
              <primitive object={SharedMaterials.darkSteel} attach="material" />
            </mesh>

            {/* Ground Floor High-Bay Engineering Workshop Doors (West exterior facade) */}
            {fIndex === 0 && (
              <group position={[-width / 2 - 0.02, 0, 0]}>
                {[-5.0, 0, 5.0].map((z, idx) => (
                  <group key={`roll-${idx}`} position={[0, 0.95, z]}>
                    {/* Metal Rollup Shutter */}
                    <mesh rotation={[0, -Math.PI / 2, 0]}>
                      <boxGeometry args={[2.8, 1.8, 0.08]} />
                      <primitive object={SharedMaterials.shutterMetal} attach="material" />
                    </mesh>
                    {/* Safety Hazard Lintels */}
                    <mesh position={[-0.04, 0.98, 0]} rotation={[0, -Math.PI / 2, 0]}>
                      <boxGeometry args={[3.0, 0.16, 0.12]} />
                      <primitive object={SharedMaterials.hazardStripes} attach="material" />
                    </mesh>
                  </group>
                ))}
              </group>
            )}

            {/* Upper Floor Industrial Strip Windows */}
            {!isLowerFloor && fIndex > 0 && (
              <>
                {[-6.4, -3.2, 0, 3.2, 6.4].map((z, idx) => (
                  <FramedWindow
                    key={`w-strip-${idx}`}
                    width={2.0}
                    height={1.1}
                    position={[-width / 2 - 0.02, floorHeight / 2, z]}
                    rotation={[0, -Math.PI / 2, 0]}
                    hasStoneFraming={false}
                  />
                ))}
              </>
            )}

            {/* East Facade Windows (Courtyard side) */}
            {!isLowerFloor && (
              <>
                {[-6.4, -3.2, 3.2, 6.4].map((z, idx) => (
                  <FramedWindow
                    key={`e-win-${idx}`}
                    width={1.6}
                    height={1.05}
                    position={[width / 2 + 0.02, floorHeight / 2, z]}
                    rotation={[0, Math.PI / 2, 0]}
                    hasStoneFraming={false}
                  />
                ))}
              </>
            )}
          </group>
        );
      })}

      {/* Structural Concrete Pilasters (Full Building Height) */}
      {!isCutaway &&
        pilasters.map((p) => (
          <mesh key={p.key} position={p.pos} castShadow>
            <boxGeometry args={[0.24, building.floors * floorHeight, 0.38]} />
            <primitive object={SharedMaterials.concreteGrey} attach="material" />
          </mesh>
        ))}

      {/* Modern Industrial Entrance Portico (East Facade facing central campus) */}
      {(!isCutaway || selectedFloor === 'Ground Floor') && (
        <group position={[width / 2, 0.2, 0]}>
          {/* Concrete Approach Ramp & Steps */}
          <mesh position={[0.7, 0.05, 0]}>
            <boxGeometry args={[1.4, 0.1, 4.0]} />
            <primitive object={SharedMaterials.concreteGrey} attach="material" />
          </mesh>
          {/* Steel Frame Canopy */}
          <mesh position={[0.8, 2.5, 0]} castShadow>
            <boxGeometry args={[1.8, 0.18, 4.2]} />
            <primitive object={SharedMaterials.darkSteel} attach="material" />
          </mesh>
          {/* Steel I-beam supports */}
          {[-1.8, 1.8].map((z, idx) => (
            <mesh key={`supp-${idx}`} position={[1.5, 1.25, z]}>
              <boxGeometry args={[0.12, 2.5, 0.12]} />
              <primitive object={SharedMaterials.darkSteel} attach="material" />
            </mesh>
          ))}
          {/* Glass Entryway */}
          <mesh position={[-0.02, 1.0, 0]}>
            <boxGeometry args={[0.08, 2.0, 2.6]} />
            <primitive object={SharedMaterials.glassCurtain} attach="material" />
          </mesh>
        </group>
      )}

      {/* Exterior Dark Steel Fire Escape Staircase (North Wall) */}
      {!isCutaway && (
        <group position={[0, 0.2, -depth / 2 - 0.8]}>
          {/* Steel Vertical Columns */}
          {[-1.5, 1.5].map((x, idx) => (
            <mesh key={`fire-col-${idx}`} position={[x, (building.floors * floorHeight) / 2, 0]}>
              <cylinderGeometry args={[0.06, 0.06, building.floors * floorHeight, 8]} />
              <primitive object={SharedMaterials.darkSteel} attach="material" />
            </mesh>
          ))}
          {/* Landings per floor */}
          {Array.from({ length: building.floors }).map((_, f) => (
            <group key={`land-${f}`} position={[0, (f + 1) * floorHeight - 0.1, 0]}>
              {/* Grated steel platform */}
              <mesh>
                <boxGeometry args={[3.2, 0.08, 1.4]} />
                <primitive object={SharedMaterials.darkSteel} attach="material" />
              </mesh>
              {/* Railing */}
              <mesh position={[0, 0.45, 0.65]}>
                <boxGeometry args={[3.2, 0.8, 0.04]} />
                <primitive object={SharedMaterials.darkSteel} attach="material" />
              </mesh>
              <mesh position={[1.55, 0.45, 0]}>
                <boxGeometry args={[0.04, 0.8, 1.3]} />
                <primitive object={SharedMaterials.darkSteel} attach="material" />
              </mesh>
              <mesh position={[-1.55, 0.45, 0]}>
                <boxGeometry args={[0.04, 0.8, 1.3]} />
                <primitive object={SharedMaterials.darkSteel} attach="material" />
              </mesh>
            </group>
          ))}
          {/* Diagonal Stair Flights */}
          {Array.from({ length: building.floors - 1 }).map((_, f) => (
            <mesh
              key={`flight-${f}`}
              position={[0, (f + 0.5) * floorHeight + 0.5, 0.2]}
              rotation={[0.55 * (f % 2 === 0 ? 1 : -1), 0, 0]}
            >
              <boxGeometry args={[1.2, 0.08, floorHeight * 1.3]} />
              <primitive object={SharedMaterials.darkSteel} attach="material" />
            </mesh>
          ))}
        </group>
      )}

      {/* Industrial Roof Equipment */}
      {!isCutaway && (
        <group position={[0, building.floors * floorHeight + 0.2, 0]}>
          {/* Gravel Roof Deck */}
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[width, 0.1, depth]} />
            <primitive object={SharedMaterials.roofGravel} attach="material" />
          </mesh>
          {/* Parapet */}
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[width + 0.14, 0.4, depth + 0.14]} />
            <primitive object={SharedMaterials.concreteGrey} attach="material" />
          </mesh>

          {/* Heavy Packaged Industrial Rooftop Chiller */}
          <group position={[-2.5, 0.8, 3.5]}>
            <mesh castShadow>
              <boxGeometry args={[3.4, 1.4, 2.2]} />
              <primitive object={SharedMaterials.darkSteel} attach="material" />
            </mesh>
            {/* Chiller Dual Fans */}
            <mesh position={[-0.8, 0.75, 0]}>
              <cylinderGeometry args={[0.55, 0.55, 0.15, 16]} />
              <primitive object={SharedMaterials.chromeSteel} attach="material" />
            </mesh>
            <mesh position={[0.8, 0.75, 0]}>
              <cylinderGeometry args={[0.55, 0.55, 0.15, 16]} />
              <primitive object={SharedMaterials.chromeSteel} attach="material" />
            </mesh>
          </group>

          {/* Curved Industrial Ventilation Cowls */}
          {[-4.0, -1.0].map((z, idx) => (
            <group key={`cowl-${idx}`} position={[2.5, 0.7, z]}>
              <mesh position={[0, 0.4, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 0.8, 16]} />
                <primitive object={SharedMaterials.chromeSteel} attach="material" />
              </mesh>
              <mesh position={[0.2, 0.9, 0]} rotation={[0, 0, Math.PI / 4]}>
                <cylinderGeometry args={[0.3, 0.3, 0.5, 16]} />
                <primitive object={SharedMaterials.chromeSteel} attach="material" />
              </mesh>
            </group>
          ))}

          {/* Elevated Industrial Water Storage Tank */}
          <group position={[2.5, 1.4, 5.0]}>
            {/* Tank Steel Lattice Legs */}
            {[-0.6, 0.6].map((x, xi) =>
              [-0.6, 0.6].map((z, zi) => (
                <mesh key={`leg-${xi}-${zi}`} position={[x, -0.6, z]}>
                  <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
                  <primitive object={SharedMaterials.darkSteel} attach="material" />
                </mesh>
              ))
            )}
            {/* Cylindrical Tank Body */}
            <mesh position={[0, 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.9, 0.9, 1.5, 24]} />
              <primitive object={SharedMaterials.chromeSteel} attach="material" />
            </mesh>
            {/* Domed Cap */}
            <mesh position={[0, 1.3, 0]}>
              <sphereGeometry args={[0.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <primitive object={SharedMaterials.chromeSteel} attach="material" />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}

// ─── 3. CENTRAL LIBRARY: MODERN ACADEMIC & GLASS CURTAIN WALL ────────────────

function LibraryRenderer({ building, mats }) {
  const { width, depth, floorHeight } = building.dimensions;
  const totalHeight = building.floors * floorHeight;

  return (
    <group>
      {/* Plinth */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.6, 0.2, depth + 0.6]} />
        <primitive object={SharedMaterials.plinthGrey} attach="material" />
      </mesh>

      {/* Main Structural Building Envelope in Slate/Navy Brick */}
      <mesh position={[0, totalHeight / 2 + 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, totalHeight, depth]} />
        <primitive object={mats.base} attach="material" />
      </mesh>

      {/* Monumental Double-Height Glass Curtain Wall (South Facade) */}
      <group position={[0, totalHeight / 2 + 0.2, depth / 2 + 0.04]}>
        {/* Recessed Glass Facade */}
        <mesh>
          <boxGeometry args={[width - 1.2, totalHeight - 0.6, 0.1]} />
          <primitive object={SharedMaterials.glassCurtain} attach="material" />
        </mesh>

        {/* Vertical Solar Louvers / Shading Fins */}
        {[-3.6, -2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7, 3.6].map((x, idx) => (
          <mesh key={`louver-${idx}`} position={[x, 0, 0.25]} castShadow>
            <boxGeometry args={[0.08, totalHeight - 0.4, 0.45]} />
            <primitive object={SharedMaterials.stoneTrim} attach="material" />
          </mesh>
        ))}

        {/* Horizontal Mullion Lines */}
        {[-1.2, 1.2].map((y, idx) => (
          <mesh key={`mull-${idx}`} position={[0, y, 0.08]}>
            <boxGeometry args={[width - 1.2, 0.06, 0.12]} />
            <primitive object={SharedMaterials.darkSteel} attach="material" />
          </mesh>
        ))}
      </group>

      {/* North & Side Windows */}
      {[-2.5, 2.5].map((x, idx) => (
        <group key={`north-w-${idx}`} position={[x, totalHeight / 2 + 0.2, -depth / 2 - 0.02]}>
          <mesh>
            <boxGeometry args={[2.4, totalHeight - 1.2, 0.08]} />
            <primitive object={SharedMaterials.windowDark} attach="material" />
          </mesh>
        </group>
      ))}

      {/* Grand Entrance: Broad Steps, Cantilevered Canopy & 3D Signage */}
      <group position={[0, 0.2, depth / 2]}>
        {/* Broad Tiered Entrance Steps */}
        <mesh position={[0, 0.05, 1.2]} receiveShadow>
          <boxGeometry args={[5.5, 0.1, 2.0]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>
        <mesh position={[0, 0.15, 0.8]} receiveShadow>
          <boxGeometry args={[4.8, 0.1, 1.4]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>
        <mesh position={[0, 0.25, 0.4]} receiveShadow>
          <boxGeometry args={[4.2, 0.1, 0.8]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>

        {/* Cantilevered Modern Glass & Steel Canopy */}
        <mesh position={[0, 2.6, 1.2]} castShadow>
          <boxGeometry args={[4.4, 0.14, 2.2]} />
          <primitive object={SharedMaterials.darkSteel} attach="material" />
        </mesh>
        {/* Slender Suspension Stay Rods */}
        {[-1.8, 1.8].map((x, idx) => (
          <mesh key={`rod-${idx}`} position={[x, 3.4, 1.6]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.8, 8]} />
            <primitive object={SharedMaterials.chromeSteel} attach="material" />
          </mesh>
        ))}

        {/* 3D Signage: "CENTRAL LIBRARY" */}
        <Text
          position={[0, 2.85, 1.25]}
          fontSize={0.28}
          color="#d4af37"
          fontWeight="bold"
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.02}
          outlineColor="#0f172a"
        >
          CENTRAL LIBRARY
        </Text>

        {/* Glazed Double Automatic Doors with Interior Glow */}
        <mesh position={[0, 1.1, 0.05]}>
          <boxGeometry args={[2.2, 1.9, 0.1]} />
          <primitive object={SharedMaterials.windowLit} attach="material" />
        </mesh>
        <mesh position={[0, 1.1, 0.11]}>
          <boxGeometry args={[0.06, 1.9, 0.02]} />
          <primitive object={SharedMaterials.darkSteel} attach="material" />
        </mesh>
      </group>

      {/* Roof: Perimeter Parapet & Pyramidal Atrium Skylight */}
      <group position={[0, totalHeight + 0.2, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[width, 0.1, depth]} />
          <primitive object={SharedMaterials.roofGravel} attach="material" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[width + 0.12, 0.35, depth + 0.12]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>

        {/* Central Faceted Glass Skylight Atrium */}
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[3.2, 1.4, 4]} />
            <primitive object={SharedMaterials.skylightGlass} attach="material" />
          </mesh>
          {/* Metallic Mullion Ridges */}
          <mesh position={[0, 0.7, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[3.25, 1.42, 4]} />
            <meshBasicMaterial color="#1e293b" wireframe />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// ─── 4. AUDITORIUM: RIBBED BARREL VAULT & NEOCLASSICAL COLONNADE ──────────────

function AuditoriumRenderer({ building, mats }) {
  const { width, depth, floorHeight } = building.dimensions;

  return (
    <group>
      {/* Stepped Podium Base */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.8, 0.2, depth + 1.2]} />
        <primitive object={SharedMaterials.plinthGrey} attach="material" />
      </mesh>

      {/* Central Auditorium Main Hall Body */}
      <mesh position={[0, floorHeight / 2 + 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 2, floorHeight, depth]} />
        <primitive object={mats.base} attach="material" />
      </mesh>

      {/* Stepped Side Service Wings (East and West) */}
      {[-width / 2 + 0.5, width / 2 - 0.5].map((x, idx) => (
        <group key={`wing-${idx}`} position={[x, (floorHeight * 0.7) / 2 + 0.2, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.6, floorHeight * 0.7, depth - 1.0]} />
            <primitive object={mats.base} attach="material" />
          </mesh>
          <mesh position={[0, (floorHeight * 0.7) / 2 + 0.05, 0]}>
            <boxGeometry args={[1.7, 0.1, depth - 0.9]} />
            <primitive object={SharedMaterials.stoneTrim} attach="material" />
          </mesh>
          {/* Vertical Slit Windows */}
          {[-3.5, 0, 3.5].map((z, zi) => (
            <mesh key={`slit-${zi}`} position={[Math.sign(x) * 0.82, 0, z]}>
              <boxGeometry args={[0.06, 1.4, 0.4]} />
              <primitive object={SharedMaterials.windowDark} attach="material" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Monumental Ribbed Barrel-Vault Roof */}
      <group position={[0, floorHeight + 0.2, 0]}>
        {/* Semi-Cylindrical Vault Surface */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry
            args={[(width - 2) / 2, (width - 2) / 2, depth + 0.1, 32, 1, false, 0, Math.PI]}
          />
          <primitive object={mats.roof} attach="material" />
        </mesh>

        {/* Raised Standing-Seam Structural Ribs along the curve */}
        {[-5.0, -2.5, 0, 2.5, 5.0].map((z, idx) => (
          <mesh key={`rib-${idx}`} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry
              args={[(width - 1.8) / 2, (width - 1.8) / 2, 0.18, 32, 1, false, 0, Math.PI]}
            />
            <primitive object={SharedMaterials.bronzeRib} attach="material" />
          </mesh>
        ))}

        {/* Solid Gable End Walls with Lunette Medallion Windows */}
        {[-depth / 2 - 0.06, depth / 2 + 0.06].map((z, idx) => (
          <group key={`gable-${idx}`} position={[0, 0, z]} rotation={[0, idx === 0 ? Math.PI : 0, Math.PI / 2]}>
            <mesh>
              <circleGeometry args={[(width - 2) / 2, 32, 0, Math.PI]} />
              <primitive object={mats.base} attach="material" />
            </mesh>
            {/* Arched Lunette Glass Window */}
            <mesh position={[0, 0.02, 0]}>
              <circleGeometry args={[1.4, 24, 0, Math.PI]} />
              <primitive object={SharedMaterials.glassCurtain} attach="material" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Grand Neoclassical Colonnade Portico (South Facade) */}
      <group position={[0, 0.2, depth / 2]}>
        {/* Monumental Steps */}
        <mesh position={[0, 0.08, 1.8]} receiveShadow>
          <boxGeometry args={[7.2, 0.16, 2.2]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>
        <mesh position={[0, 0.22, 1.2]} receiveShadow>
          <boxGeometry args={[6.4, 0.14, 1.4]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>

        {/* 4 Monumental Cylindrical Columns */}
        {[-2.6, -0.85, 0.85, 2.6].map((x, idx) => (
          <group key={`p-col-${idx}`} position={[x, 0, 1.8]}>
            {/* Column Base */}
            <mesh position={[0, 0.35, 0]}>
              <boxGeometry args={[0.55, 0.2, 0.55]} />
              <primitive object={SharedMaterials.stoneTrim} attach="material" />
            </mesh>
            {/* Fluted Column Shaft */}
            <mesh position={[0, 2.2, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.25, 3.5, 20]} />
              <primitive object={SharedMaterials.stoneTrim} attach="material" />
            </mesh>
            {/* Capital */}
            <mesh position={[0, 4.05, 0]}>
              <boxGeometry args={[0.55, 0.2, 0.55]} />
              <primitive object={SharedMaterials.stoneTrim} attach="material" />
            </mesh>
          </group>
        ))}

        {/* Portico Classical Entablature */}
        <mesh position={[0, 4.25, 1.8]} castShadow>
          <boxGeometry args={[6.8, 0.35, 1.6]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>

        {/* Classical Triangular Pediment Roof */}
        <group position={[0, 4.85, 1.8]}>
          <mesh rotation={[0, 0, 0]} castShadow>
            <coneGeometry args={[3.8, 1.1, 4]} />
            <primitive object={SharedMaterials.stoneTrim} attach="material" />
          </mesh>
        </group>

        {/* Recessed Grand Foyer Double-Height Glass Entryway */}
        <mesh position={[0, 1.8, 0.1]}>
          <boxGeometry args={[5.2, 3.2, 0.15]} />
          <primitive object={SharedMaterials.glassCurtain} attach="material" />
        </mesh>
        {/* Double Entrance Doors */}
        <mesh position={[0, 1.0, 0.2]}>
          <boxGeometry args={[2.0, 1.9, 0.1]} />
          <primitive object={SharedMaterials.darkSteel} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

// ─── 5. CANTEEN: SOCIAL DINING, AWNING & PERGOLA PATIO ───────────────────────

function CanteenRenderer({ building, mats }) {
  const { width, depth, floorHeight } = building.dimensions;

  return (
    <group>
      {/* Plinth */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.6, 0.2, depth + 0.6]} />
        <primitive object={SharedMaterials.plinthGrey} attach="material" />
      </mesh>

      {/* Main Dining Hall Envelope */}
      <mesh position={[0, floorHeight / 2 + 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, floorHeight, depth]} />
        <primitive object={mats.base} attach="material" />
      </mesh>

      {/* Panoramic Service Windows (South Facade) */}
      <group position={[0, floorHeight / 2 + 0.2, depth / 2 + 0.04]}>
        <mesh>
          <boxGeometry args={[width - 1.6, 1.5, 0.1]} />
          <primitive object={SharedMaterials.glassCurtain} attach="material" />
        </mesh>
        {/* Service Counter Shelf */}
        <mesh position={[0, -0.8, 0.15]}>
          <boxGeometry args={[width - 1.4, 0.12, 0.3]} />
          <primitive object={SharedMaterials.stoneTrim} attach="material" />
        </mesh>
      </group>

      {/* Slanted Terracotta Tiled Awning across Front Facade */}
      <group position={[0, floorHeight + 0.1, depth / 2 + 0.7]} rotation={[0.3, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[width + 0.4, 0.12, 1.6]} />
          <primitive object={SharedMaterials.terracottaTile} attach="material" />
        </mesh>
        {/* Timber Support Brackets */}
        {[-3.5, -1.2, 1.2, 3.5].map((x, idx) => (
          <mesh key={`brk-${idx}`} position={[x, -0.25, -0.4]} rotation={[-0.4, 0, 0]}>
            <boxGeometry args={[0.1, 0.6, 0.1]} />
            <primitive object={SharedMaterials.timberWood} attach="material" />
          </mesh>
        ))}
      </group>

      {/* Commercial Kitchen Exhaust Flue & Ventilation Stack */}
      <group position={[-2.8, floorHeight + 1.1, -3.5]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.3, 0.35, 1.8, 16]} />
          <primitive object={SharedMaterials.chromeSteel} attach="material" />
        </mesh>
        {/* Conical Rain Cowl Cap */}
        <mesh position={[0, 1.0, 0]}>
          <coneGeometry args={[0.5, 0.3, 16]} />
          <primitive object={SharedMaterials.chromeSteel} attach="material" />
        </mesh>
      </group>

      {/* Roof Deck & Trim */}
      <mesh position={[0, floorHeight + 0.25, 0]}>
        <boxGeometry args={[width + 0.2, 0.15, depth + 0.2]} />
        <primitive object={mats.roof} attach="material" />
      </mesh>

      {/* Outdoor Paved Dining Terrace with Timber Pergola & Parasol Tables */}
      <group position={[0, 0.05, depth / 2 + 3.4]}>
        {/* Flagstone Patio Slab */}
        <mesh receiveShadow>
          <boxGeometry args={[11.5, 0.1, 5.0]} />
          <primitive object={SharedMaterials.patioPaver} attach="material" />
        </mesh>

        {/* Timber Pergola Structure */}
        <group position={[-2.5, 1.5, 0]}>
          {/* 4 Timber Posts */}
          {[-2.2, 2.2].map((px, pxi) =>
            [-1.8, 1.8].map((pz, pzi) => (
              <mesh key={`p-post-${pxi}-${pzi}`} position={[px, 0, pz]} castShadow>
                <boxGeometry args={[0.16, 2.9, 0.16]} />
                <primitive object={SharedMaterials.timberWood} attach="material" />
              </mesh>
            ))
          )}
          {/* Overhead Timber Crossbeams */}
          {[-1.8, -0.9, 0, 0.9, 1.8].map((bz, bzi) => (
            <mesh key={`p-beam-${bzi}`} position={[0, 1.48, bz]} castShadow>
              <boxGeometry args={[5.0, 0.1, 0.14]} />
              <primitive object={SharedMaterials.timberWood} attach="material" />
            </mesh>
          ))}
        </group>

        {/* 3 Outdoor Dining Sets with Parasols and Benches */}
        {[
          { x: -3.6, z: 0.2, color: SharedMaterials.umbrellaRed },
          { x: -0.6, z: 0.2, color: SharedMaterials.umbrellaBlue },
          { x: 2.8, z: 0.2, color: SharedMaterials.umbrellaGreen },
        ].map((table, idx) => (
          <group key={`table-${idx}`} position={[table.x, 0, table.z]}>
            {/* Table Top */}
            <mesh position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.65, 0.65, 0.06, 16]} />
              <primitive object={SharedMaterials.stoneTrim} attach="material" />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.5, 8]} />
              <primitive object={SharedMaterials.darkSteel} attach="material" />
            </mesh>
            {/* Two Side Benches */}
            {[-0.8, 0.8].map((bx, bi) => (
              <group key={`bench-${bi}`} position={[bx, 0.24, 0]}>
                <mesh>
                  <boxGeometry args={[0.28, 0.06, 1.1]} />
                  <primitive object={SharedMaterials.timberWood} attach="material" />
                </mesh>
                <mesh position={[0, -0.12, 0]}>
                  <boxGeometry args={[0.2, 0.24, 0.8]} />
                  <primitive object={SharedMaterials.darkSteel} attach="material" />
                </mesh>
              </group>
            ))}
            {/* Parasol / Umbrella */}
            <mesh position={[0, 1.1, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 1.3, 8]} />
              <primitive object={SharedMaterials.chromeSteel} attach="material" />
            </mesh>
            <mesh position={[0, 1.85, 0]} castShadow>
              <coneGeometry args={[1.1, 0.45, 12]} />
              <primitive object={table.color} attach="material" />
            </mesh>
          </group>
        ))}

        {/* Planter Boxes Framing the Patio Edge */}
        {[-4.8, 4.8].map((px, pi) => (
          <group key={`planter-${pi}`} position={[px, 0.25, 2.1]}>
            <mesh>
              <boxGeometry args={[1.2, 0.4, 0.6]} />
              <primitive object={SharedMaterials.stoneTrim} attach="material" />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <sphereGeometry args={[0.3, 8, 8]} />
              <primitive object={SharedMaterials.foliageGreen} attach="material" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// ─── 6. HOSTEL: DORM BALCONIES & ROOFTOP SUSTAINABILITY ──────────────────────

function HostelRenderer({ building, mats }) {
  const { width, depth, floorHeight } = building.dimensions;
  const totalHeight = building.floors * floorHeight;

  return (
    <group>
      {/* Plinth */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.4, 0.2, depth + 0.4]} />
        <primitive object={SharedMaterials.plinthGrey} attach="material" />
      </mesh>

      {/* Main Residential Block Envelope */}
      <mesh position={[0, totalHeight / 2 + 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, totalHeight, depth]} />
        <primitive object={mats.base} attach="material" />
      </mesh>

      {/* Floors with Repeated Dorm Windows & Cantilevered Balconies */}
      {Array.from({ length: building.floors }).map((_, fIndex) => {
        const yBase = fIndex * floorHeight + 0.2;
        const isUpperFloor = fIndex > 0;

        return (
          <group key={`hf-${fIndex}`} position={[0, yBase, 0]}>
            {/* Floor Separation Trim */}
            <mesh position={[0, floorHeight - 0.04, 0]}>
              <boxGeometry args={[width + 0.08, 0.08, depth + 0.08]} />
              <primitive object={mats.trim} attach="material" />
            </mesh>

            {/* Cantilevered Dorm Balconies on Upper Floors (East & West Facades) */}
            {isUpperFloor && (
              <>
                {[-3.6, 0, 3.6].map((z, idx) => (
                  <React.Fragment key={`balc-${idx}`}>
                    {/* East Balcony */}
                    <group position={[width / 2 + 0.4, 0.1, z]}>
                      {/* Balcony Floor Slab */}
                      <mesh castShadow receiveShadow>
                        <boxGeometry args={[0.8, 0.1, 2.2]} />
                        <primitive object={mats.trim} attach="material" />
                      </mesh>
                      {/* Modern Metal Railing */}
                      <mesh position={[0.36, 0.4, 0]}>
                        <boxGeometry args={[0.04, 0.75, 2.2]} />
                        <primitive object={SharedMaterials.darkSteel} attach="material" />
                      </mesh>
                      <mesh position={[0, 0.4, 1.06]}>
                        <boxGeometry args={[0.74, 0.75, 0.04]} />
                        <primitive object={SharedMaterials.darkSteel} attach="material" />
                      </mesh>
                      <mesh position={[0, 0.4, -1.06]}>
                        <boxGeometry args={[0.74, 0.75, 0.04]} />
                        <primitive object={SharedMaterials.darkSteel} attach="material" />
                      </mesh>
                    </group>

                    {/* West Balcony */}
                    <group position={[-width / 2 - 0.4, 0.1, z]}>
                      <mesh castShadow receiveShadow>
                        <boxGeometry args={[0.8, 0.1, 2.2]} />
                        <primitive object={mats.trim} attach="material" />
                      </mesh>
                      <mesh position={[-0.36, 0.4, 0]}>
                        <boxGeometry args={[0.04, 0.75, 2.2]} />
                        <primitive object={SharedMaterials.darkSteel} attach="material" />
                      </mesh>
                      <mesh position={[0, 0.4, 1.06]}>
                        <boxGeometry args={[0.74, 0.75, 0.04]} />
                        <primitive object={SharedMaterials.darkSteel} attach="material" />
                      </mesh>
                      <mesh position={[0, 0.4, -1.06]}>
                        <boxGeometry args={[0.74, 0.75, 0.04]} />
                        <primitive object={SharedMaterials.darkSteel} attach="material" />
                      </mesh>
                    </group>
                  </React.Fragment>
                ))}
              </>
            )}

            {/* Dorm Room Windows */}
            {[-4.2, -1.8, 1.8, 4.2].map((z, idx) => (
              <React.Fragment key={`d-win-${idx}`}>
                <FramedWindow
                  width={1.2}
                  height={0.9}
                  position={[width / 2 + 0.02, floorHeight / 2, z]}
                  rotation={[0, Math.PI / 2, 0]}
                  hasStoneFraming={false}
                />
                <FramedWindow
                  width={1.2}
                  height={0.9}
                  position={[-width / 2 - 0.02, floorHeight / 2, z]}
                  rotation={[0, -Math.PI / 2, 0]}
                  hasStoneFraming={false}
                />
              </React.Fragment>
            ))}
          </group>
        );
      })}

      {/* Ground Floor Entrance Porch & Security Kiosk (South Facade) */}
      <group position={[0, 0.2, depth / 2]}>
        {/* Entry Porch Canopy */}
        <mesh position={[0, 2.3, 1.0]} castShadow>
          <boxGeometry args={[3.2, 0.16, 2.0]} />
          <primitive object={mats.trim} attach="material" />
        </mesh>
        {/* Support Pillars */}
        {[-1.4, 1.4].map((x, idx) => (
          <mesh key={`h-post-${idx}`} position={[x, 1.15, 1.8]}>
            <cylinderGeometry args={[0.08, 0.08, 2.3, 8]} />
            <primitive object={SharedMaterials.darkSteel} attach="material" />
          </mesh>
        ))}
        {/* Security Reception Kiosk Window */}
        <mesh position={[0.9, 1.1, 0.05]}>
          <boxGeometry args={[1.0, 1.0, 0.08]} />
          <primitive object={SharedMaterials.windowLit} attach="material" />
        </mesh>
        {/* Glass Entrance Double Door */}
        <mesh position={[-0.5, 1.0, 0.05]}>
          <boxGeometry args={[1.6, 2.0, 0.08]} />
          <primitive object={SharedMaterials.glassCurtain} attach="material" />
        </mesh>
      </group>

      {/* Rooftop Sustainable Utilities: Solar Array & Water Storage Tanks */}
      <group position={[0, totalHeight + 0.2, 0]}>
        {/* Roof Deck */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[width, 0.1, depth]} />
          <primitive object={SharedMaterials.roofGravel} attach="material" />
        </mesh>
        {/* Parapet Wall */}
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[width + 0.1, 0.4, depth + 0.1]} />
          <primitive object={mats.base} attach="material" />
        </mesh>

        {/* 4 Angled Solar Hot-Water Collector Panels (Facing South) */}
        {[-1.8, 1.8].map((x, xi) =>
          [-2.5, 0.5].map((z, zi) => (
            <group key={`solar-${xi}-${zi}`} position={[x, 0.4, z]} rotation={[0.45, 0, 0]}>
              {/* Solar Panel Frame */}
              <mesh castShadow>
                <boxGeometry args={[1.8, 0.08, 1.2]} />
                <primitive object={SharedMaterials.solarFrame} attach="material" />
              </mesh>
              {/* Photovoltaic / Solar Thermal Glass Layer */}
              <mesh position={[0, 0.05, 0]}>
                <boxGeometry args={[1.7, 0.02, 1.1]} />
                <primitive object={SharedMaterials.solarPanel} attach="material" />
              </mesh>
            </group>
          ))
        )}

        {/* Twin Elevated Potable Water Storage Tanks (Sintex Blue) */}
        <group position={[0, 0.8, -4.2]}>
          {/* Steel Skid Frame */}
          <mesh position={[0, -0.4, 0]}>
            <boxGeometry args={[3.2, 0.1, 1.8]} />
            <primitive object={SharedMaterials.darkSteel} attach="material" />
          </mesh>
          {/* Dual Tanks */}
          {[-0.9, 0.9].map((tx, ti) => (
            <mesh key={`tank-${ti}`} position={[tx, 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.65, 0.65, 1.3, 20]} />
              <primitive object={SharedMaterials.waterTankBlue} attach="material" />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

// ─── MAIN BUILDING RENDERER EXPORT ───────────────────────────────────────────

export default function BuildingRenderer({
  buildings,
  selectedBuilding,
  selectedFloor,
  selectedRoomId,
  onSelectBuilding,
  _onSelectFloor,
  onSelectRoom,
  enrichedRooms,
  zoomLevel,
}) {
  return (
    <group>
      {buildings.map((building) => {
        const isSelected = selectedBuilding === building.name;
        const mats = getBuildingMaterials(building.colors);

        // Find rooms for active cutaway floor
        let cutawayRooms = [];
        if (isSelected && selectedFloor && enrichedRooms) {
          cutawayRooms = enrichedRooms.filter(
            (r) => r.building === building.name && r.floor === selectedFloor
          );
        }

        const buildingProps = {
          building,
          mats,
          isSelected,
          selectedFloor,
          cutawayRooms,
          onSelectRoom,
          selectedRoomId,
        };

        const totalHeight = building.floors * building.dimensions.floorHeight;

        return (
          <group
            key={building.id}
            position={building.position}
            rotation={[0, building.rotation, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBuilding(building.name);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Selection Highlight Wireframe (Campus Overview mode) */}
            {isSelected && !selectedFloor && (
              <mesh position={[0, totalHeight / 2 + 0.2, 0]}>
                <boxGeometry
                  args={[
                    building.dimensions.width + 0.7,
                    totalHeight + 0.7,
                    building.dimensions.depth + 0.7,
                  ]}
                />
                <primitive object={SharedMaterials.outline} attach="material" />
              </mesh>
            )}

            {/* Render Specialized Procedural Architectural Models */}
            {building.id === 'block-1' && <Block1Renderer {...buildingProps} />}
            {building.id === 'block-2' && <Block2Renderer {...buildingProps} />}
            {building.id === 'library' && <LibraryRenderer {...buildingProps} />}
            {building.id === 'auditorium' && <AuditoriumRenderer {...buildingProps} />}
            {building.id === 'canteen' && <CanteenRenderer {...buildingProps} />}
            {(building.id === 'hostel-boys' || building.id === 'hostel-girls') && (
              <HostelRenderer {...buildingProps} />
            )}

            {/* 3D Billboard Label */}
            <BuildingLabel
              name={building.name}
              subtitle={building.subtitle}
              position={[0, totalHeight + 2.8, 0]}
              zoomLevel={zoomLevel}
            />
          </group>
        );
      })}
    </group>
  );
}

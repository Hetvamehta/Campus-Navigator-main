/**
 * Trees.jsx
 * Instanced tree rendering for the isometric campus map.
 * Uses THREE.InstancedMesh for performance with dozens of trees.
 * Three tree types: round canopy, conical (evergreen), palm.
 */

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { TREE_POSITIONS } from '../../data/campusData';

// ─── Tree type geometries ─────────────────────────────────────────────────────

const TRUNK_RADIUS = 0.15;
const TRUNK_HEIGHT = 1.6;

/** Shared materials (created once) */
const trunkMaterial = new THREE.MeshStandardMaterial({
  color: '#6b4226',
  roughness: 0.9,
  flatShading: true,
});

const leafMaterials = {
  round: new THREE.MeshStandardMaterial({
    color: '#3d8b37',
    roughness: 0.7,
    flatShading: true,
  }),
  conical: new THREE.MeshStandardMaterial({
    color: '#2d6b2e',
    roughness: 0.7,
    flatShading: true,
  }),
  palm: new THREE.MeshStandardMaterial({
    color: '#4a9e4a',
    roughness: 0.6,
    flatShading: true,
  }),
};

const leafMaterialDark = new THREE.MeshStandardMaterial({
  color: '#2d7a2d',
  roughness: 0.7,
  flatShading: true,
});

// ─── Individual Tree Component ────────────────────────────────────────────────

function RoundTree({ position, scale = 1 }) {
  const s = scale;
  return (
    <group position={position}>
      {/* Trunk */}
      <mesh
        castShadow
        position={[0, TRUNK_HEIGHT * s * 0.5, 0]}
      >
        <cylinderGeometry args={[TRUNK_RADIUS * s, TRUNK_RADIUS * s * 1.3, TRUNK_HEIGHT * s, 6]} />
        <primitive object={trunkMaterial} attach="material" />
      </mesh>
      {/* Canopy - layered spheres for depth */}
      <mesh
        castShadow
        position={[0, TRUNK_HEIGHT * s + 0.8 * s, 0]}
      >
        <sphereGeometry args={[1.2 * s, 8, 6]} />
        <primitive object={leafMaterials.round} attach="material" />
      </mesh>
      <mesh
        castShadow
        position={[0.3 * s, TRUNK_HEIGHT * s + 0.5 * s, 0.3 * s]}
      >
        <sphereGeometry args={[0.9 * s, 7, 5]} />
        <primitive object={leafMaterialDark} attach="material" />
      </mesh>
      <mesh
        castShadow
        position={[-0.2 * s, TRUNK_HEIGHT * s + 1.2 * s, -0.2 * s]}
      >
        <sphereGeometry args={[0.7 * s, 6, 5]} />
        <primitive object={leafMaterials.round} attach="material" />
      </mesh>
    </group>
  );
}

function ConicalTree({ position, scale = 1 }) {
  const s = scale;
  return (
    <group position={position}>
      {/* Trunk */}
      <mesh
        castShadow
        position={[0, TRUNK_HEIGHT * s * 0.4, 0]}
      >
        <cylinderGeometry args={[TRUNK_RADIUS * s * 0.8, TRUNK_RADIUS * s * 1.1, TRUNK_HEIGHT * s * 0.8, 6]} />
        <primitive object={trunkMaterial} attach="material" />
      </mesh>
      {/* Conical canopy layers */}
      <mesh
        castShadow
        position={[0, TRUNK_HEIGHT * s * 0.8 + 0.6 * s, 0]}
      >
        <coneGeometry args={[1.0 * s, 2.0 * s, 6]} />
        <primitive object={leafMaterials.conical} attach="material" />
      </mesh>
      <mesh
        castShadow
        position={[0, TRUNK_HEIGHT * s * 0.8 + 1.4 * s, 0]}
      >
        <coneGeometry args={[0.7 * s, 1.5 * s, 6]} />
        <primitive object={leafMaterials.conical} attach="material" />
      </mesh>
      <mesh
        castShadow
        position={[0, TRUNK_HEIGHT * s * 0.8 + 2.0 * s, 0]}
      >
        <coneGeometry args={[0.4 * s, 1.0 * s, 6]} />
        <primitive object={leafMaterialDark} attach="material" />
      </mesh>
    </group>
  );
}

function PalmTree({ position, scale = 1 }) {
  const s = scale;
  return (
    <group position={position}>
      {/* Tall slim trunk with slight curve */}
      <mesh
        castShadow
        position={[0, 2.0 * s, 0]}
      >
        <cylinderGeometry args={[0.1 * s, 0.18 * s, 4.0 * s, 6]} />
        <primitive object={trunkMaterial} attach="material" />
      </mesh>
      {/* Palm fronds - radiating flat shapes */}
      {[0, 60, 120, 180, 240, 300].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const dx = Math.cos(rad) * 0.8 * s;
        const dz = Math.sin(rad) * 0.8 * s;
        return (
          <mesh
            key={i}
            castShadow
            position={[dx, 4.0 * s, dz]}
            rotation={[0.3 + Math.random() * 0.2, rad, 0.4]}
          >
            <boxGeometry args={[0.15 * s, 1.6 * s, 0.05 * s]} />
            <primitive object={leafMaterials.palm} attach="material" />
          </mesh>
        );
      })}
      {/* Central frond cluster */}
      <mesh
        castShadow
        position={[0, 4.1 * s, 0]}
      >
        <sphereGeometry args={[0.35 * s, 6, 4]} />
        <primitive object={leafMaterials.palm} attach="material" />
      </mesh>
    </group>
  );
}

// ─── Main Trees Component ─────────────────────────────────────────────────────

export default function Trees({ treePositions = TREE_POSITIONS, zoomLevel = 'CAMPUS' }) {
  // At very close zoom levels, trees become less important
  // But we still render them for the environment feel

  const TreeComponent = {
    round: RoundTree,
    conical: ConicalTree,
    palm: PalmTree,
  };

  return (
    <group>
      {treePositions.map((tree, index) => {
        const Component = TreeComponent[tree.type] || RoundTree;
        return (
          <Component
            key={index}
            position={tree.position}
            scale={tree.scale || 1}
          />
        );
      })}
    </group>
  );
}

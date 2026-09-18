/**
 * campusNavGraph.js
 * Comprehensive 3D Navigation Waypoint Graph & Wayfinding Engine
 * Modeled for Saffrony Institute of Technology (Linch, Mehsana, Gujarat)
 */

import * as THREE from 'three';

// ─── CAMPUS LANDMARKS & FACILITY LOCATIONS ───────────────────────────────────────

export const CAMPUS_LANDMARKS = [
  {
    id: 'gate-main',
    name: 'Main Campus Entrance & Gate',
    shortName: 'Main Gate',
    building: 'Outdoor',
    floor: 'Ground',
    position: [0, 0.3, 32],
    category: 'entry',
    description: 'Highway entry checkpoint & visitor reception'
  },
  {
    id: 'parking-east',
    name: 'East Parking Lot (Two-Wheelers & Cars)',
    shortName: 'East Parking',
    building: 'Outdoor',
    floor: 'Ground',
    position: [9, 0.3, 26],
    category: 'parking',
    description: 'Faculty and student parking bays'
  },
  {
    id: 'parking-west',
    name: 'West Parking Lot (Visitors & Buses)',
    shortName: 'West Parking',
    building: 'Outdoor',
    floor: 'Ground',
    position: [-9, 0.3, 26],
    category: 'parking',
    description: 'Campus transit buses and visitor parking'
  },
  {
    id: 'plaza-central',
    name: 'Central Plaza & Memorial Fountain',
    shortName: 'Central Plaza',
    building: 'Outdoor',
    floor: 'Ground',
    position: [0, 0.3, 0],
    category: 'landmark',
    description: 'Campus roundabout, flagpole, and directional hub'
  },
  {
    id: 'b1-entrance',
    name: 'Block 1 - Academic Wing Entrance',
    shortName: 'Block 1 Portico',
    building: 'Block 1',
    floor: 'Ground Floor',
    position: [8.5, 0.4, 2],
    category: 'building_entry',
    description: 'Computer Engineering, IT, Basic Sciences'
  },
  {
    id: 'b2-entrance',
    name: 'Block 2 - Engineering & Labs Entrance',
    shortName: 'Block 2 Portico',
    building: 'Block 2',
    floor: 'Ground Floor',
    position: [-8.5, 0.4, 2],
    category: 'building_entry',
    description: 'Mechanical, Civil, Workshops & Research Labs'
  },
  {
    id: 'library-main',
    name: 'Central Library & Reading Hall',
    shortName: 'Central Library',
    building: 'Central Library',
    floor: 'Ground Floor',
    position: [12, 0.4, -14],
    category: 'facility',
    description: 'Books collection, digital library, and study halls'
  },
  {
    id: 'canteen-main',
    name: 'Student Cafeteria & Dining Hall',
    shortName: 'Campus Canteen',
    building: 'Canteen',
    floor: 'Ground Floor',
    position: [-12, 0.4, -14],
    category: 'facility',
    description: 'Food court, snack bar, and outdoor sit-out'
  },
  {
    id: 'auditorium-main',
    name: 'Main Auditorium & Amphitheater',
    shortName: 'Auditorium',
    building: 'Auditorium',
    floor: 'Ground Floor',
    position: [0, 0.4, -12],
    category: 'facility',
    description: 'Cultural events, seminars, and convocations'
  },
  {
    id: 'sports-ground',
    name: 'Sports Complex & Athletic Grounds',
    shortName: 'Sports Ground',
    building: 'Outdoor',
    floor: 'Ground',
    position: [14, 0.3, -28],
    category: 'sports',
    description: 'Cricket/football turf, basketball & volleyball courts'
  },
  {
    id: 'hostels-zone',
    name: 'Student Residential Hostels',
    shortName: 'Hostel Blocks',
    building: 'Hostels',
    floor: 'Ground Floor',
    position: [-14, 0.3, -28],
    category: 'residential',
    description: 'Student residence halls and common rooms'
  }
];

// ─── CLASSROOM SPATIAL MAPPINGS (ALL 60 ROOMS) ──────────────────────────────────

// Floor heights in world space
export const FLOOR_HEIGHTS = {
  'Ground Floor': 0.5,
  'First Floor': 2.8,
  'Second Floor': 5.1
};

// Helper: Generates precise 3D coordinates for rooms inside Block 1 and Block 2
function generateRoomCoordinates() {
  const rooms = [];
  const floors = [
    { name: 'Ground Floor', prefix: '1', y: 0.5 },
    { name: 'First Floor', prefix: '2', y: 2.8 },
    { name: 'Second Floor', prefix: '3', y: 5.1 }
  ];

  // Block 1 (East Wing, Center x = 15, Corridor at x = 15, Z goes from -7 to +7)
  // Rooms 01-10 on each floor
  floors.forEach((fl) => {
    // 10 rooms per floor:
    // West side (facing courtyard, x = 13): 01, 02, 03, 04, 05
    // East side (facing exterior, x = 17): 06, 07, 08, 09, 10
    const zOffsets = [6, 3, 0, -3, -6];

    for (let i = 0; i < 5; i++) {
      const roomNumWest = `${fl.prefix}0${i + 1}`;
      const roomNumEast = `${fl.prefix}${i + 6 < 10 ? '0' : ''}${i + 6}`;

      // West room
      rooms.push({
        id: `B1-${roomNumWest}`,
        roomNumber: roomNumWest,
        building: 'Block 1',
        floor: fl.name,
        position: [12.6, fl.y, zOffsets[i]],
        doorway: [14.2, fl.y, zOffsets[i]],
        corridorNode: [15, fl.y, zOffsets[i]],
        side: 'west'
      });

      // East room (Note: room 108 is Electrical Lab, 110 is Library Annex in data)
      rooms.push({
        id: `B1-${roomNumEast}`,
        roomNumber: roomNumEast,
        building: 'Block 1',
        floor: fl.name,
        position: [17.4, fl.y, zOffsets[i]],
        doorway: [15.8, fl.y, zOffsets[i]],
        corridorNode: [15, fl.y, zOffsets[i]],
        side: 'east'
      });
    }
  });

  // Block 2 (West Wing, Center x = -15, Corridor at x = -15, Z goes from -7 to +7)
  // Rooms 11-20 on each floor
  floors.forEach((fl) => {
    const zOffsets = [6, 3, 0, -3, -6];

    for (let i = 0; i < 5; i++) {
      const roomNumEast = `${fl.prefix}${11 + i}`;
      const roomNumWest = `${fl.prefix}${16 + i}`;

      // East side of Block 2 corridor (facing courtyard, x = -13)
      rooms.push({
        id: `B2-${roomNumEast}`,
        roomNumber: roomNumEast,
        building: 'Block 2',
        floor: fl.name,
        position: [-12.6, fl.y, zOffsets[i]],
        doorway: [-14.2, fl.y, zOffsets[i]],
        corridorNode: [-15, fl.y, zOffsets[i]],
        side: 'east'
      });

      // West side of Block 2 corridor (facing exterior, x = -17)
      rooms.push({
        id: `B2-${roomNumWest}`,
        roomNumber: roomNumWest,
        building: 'Block 2',
        floor: fl.name,
        position: [-17.4, fl.y, zOffsets[i]],
        doorway: [-15.8, fl.y, zOffsets[i]],
        corridorNode: [-15, fl.y, zOffsets[i]],
        side: 'west'
      });
    }
  });

  return rooms;
}

export const ALL_ROOM_COORDINATES = generateRoomCoordinates();

export const ROOM_COORDS_BY_ID = ALL_ROOM_COORDINATES.reduce((acc, r) => {
  acc[r.id] = r;
  // Also index by room number for flexible lookup
  acc[r.roomNumber] = r;
  return acc;
}, {});

// ─── NAVIGATION WAYPOINT GRAPH (NODES & EDGES) ───────────────────────────────────

/**
 * Builds the complete topological graph of nodes and walkable edges across campus grounds,
 * entrance foyers, vertical staircases, corridors, and room doorways.
 */
function buildCampusGraph() {
  const nodes = {};
  const edges = [];

  const addNode = (id, position, metadata = {}) => {
    nodes[id] = { id, position: [...position], metadata, neighbors: [] };
  };

  const addEdge = (u, v, options = {}) => {
    if (!nodes[u] || !nodes[v]) return;
    const p1 = new THREE.Vector3(...nodes[u].position);
    const p2 = new THREE.Vector3(...nodes[v].position);
    const distance = p1.distanceTo(p2);
    const isStairs = !!options.isStairs;
    const hint = options.hint || null;

    nodes[u].neighbors.push({ to: v, distance, isStairs, hint });
    nodes[v].neighbors.push({ to: u, distance, isStairs, hint });
    edges.push({ u, v, distance, isStairs });
  };

  // 1. OUTDOOR CAMPUS SPINE
  addNode('gate_main', [0, 0.3, 32], { name: 'Main Campus Entrance' });
  addNode('avenue_south', [0, 0.3, 24], { name: 'Palm Avenue South' });
  addNode('avenue_mid', [0, 0.3, 14], { name: 'Palm Avenue' });
  addNode('avenue_north', [0, 0.3, 6], { name: 'Plaza Approach' });
  addNode('plaza_central', [0, 0.3, 0], { name: 'Central Plaza Roundabout' });

  addEdge('gate_main', 'avenue_south', { hint: 'Walk north along Central Palm Avenue' });
  addEdge('avenue_south', 'avenue_mid', { hint: 'Continue straight past palm trees' });
  addEdge('avenue_mid', 'avenue_north', { hint: 'Walk towards Central Plaza' });
  addEdge('avenue_north', 'plaza_central', { hint: 'Arrive at Central Plaza Roundabout' });

  // Parking connections
  addNode('parking_east', [9, 0.3, 24], { name: 'East Parking' });
  addNode('parking_west', [-9, 0.3, 24], { name: 'West Parking' });
  addEdge('avenue_south', 'parking_east', { hint: 'Turn right into East Parking' });
  addEdge('avenue_south', 'parking_west', { hint: 'Turn left into West Parking' });

  // 2. CENTRAL PLAZA SPOKES
  // Spoke to Block 1 Entrance
  addNode('b1_path_entry', [5, 0.3, 1], { name: 'Block 1 Walkway' });
  addNode('b1_portico', [8.5, 0.4, 2], { name: 'Block 1 Main Entrance Portico' });
  addEdge('plaza_central', 'b1_path_entry', { hint: 'Turn right towards Academic Block 1' });
  addEdge('b1_path_entry', 'b1_portico', { hint: 'Step onto Block 1 entrance portico' });

  // Spoke to Block 2 Entrance
  addNode('b2_path_entry', [-5, 0.3, 1], { name: 'Block 2 Walkway' });
  addNode('b2_portico', [-8.5, 0.4, 2], { name: 'Block 2 Main Entrance Portico' });
  addEdge('plaza_central', 'b2_path_entry', { hint: 'Turn left towards Engineering Block 2' });
  addEdge('b2_path_entry', 'b2_portico', { hint: 'Step onto Block 2 entrance portico' });

  // Spoke to Central North Corridor (Auditorium, Library, Canteen)
  addNode('north_avenue', [0, 0.3, -6], { name: 'Academic Garden Walk' });
  addNode('auditorium_entry', [0, 0.4, -12], { name: 'Main Auditorium Entrance' });
  addEdge('plaza_central', 'north_avenue', { hint: 'Head north past the central garden' });
  addEdge('north_avenue', 'auditorium_entry', { hint: 'Arrive at the Campus Auditorium' });

  // Library spoke
  addNode('library_path', [6, 0.3, -8], { name: 'Library Walkway' });
  addNode('library_entry', [12, 0.4, -14], { name: 'Central Library Entrance' });
  addEdge('north_avenue', 'library_path', { hint: 'Turn right along the Library promenade' });
  addEdge('library_path', 'library_entry', { hint: 'Enter Central Library & Reading Hall' });

  // Canteen spoke
  addNode('canteen_path', [-6, 0.3, -8], { name: 'Canteen Walkway' });
  addNode('canteen_entry', [-12, 0.4, -14], { name: 'Student Cafeteria Entrance' });
  addEdge('north_avenue', 'canteen_path', { hint: 'Turn left along the Cafeteria path' });
  addEdge('canteen_path', 'canteen_entry', { hint: 'Enter the Student Canteen & Food Court' });

  // Far North Spine (Sports Ground & Hostels)
  addNode('north_far', [0, 0.3, -22], { name: 'North Boulevard' });
  addNode('sports_entry', [14, 0.3, -28], { name: 'Sports Grounds' });
  addNode('hostel_entry', [-14, 0.3, -28], { name: 'Hostel Complex' });
  addEdge('auditorium_entry', 'north_far', { hint: 'Follow the walkway behind the auditorium' });
  addEdge('north_far', 'sports_entry', { hint: 'Head right to the Sports Fields & Courts' });
  addEdge('north_far', 'hostel_entry', { hint: 'Head left to the Student Hostels' });

  // Direct connecting walkways between Block 1 & Library, Block 2 & Canteen
  addNode('b1_north_exit', [15, 0.3, -8], { name: 'Block 1 North Breezeway' });
  addEdge('b1_north_exit', 'library_entry', { hint: 'Take the covered breezeway to the Library' });

  addNode('b2_north_exit', [-15, 0.3, -8], { name: 'Block 2 North Breezeway' });
  addEdge('b2_north_exit', 'canteen_entry', { hint: 'Take the breezeway towards the Canteen' });

  // 3. INDOOR GRAPH: BLOCK 1 (3 FLOORS, CORRIDORS, STAIRCASES)
  const b1Floors = [
    { name: 'Ground Floor', prefix: '1', y: 0.5 },
    { name: 'First Floor', prefix: '2', y: 2.8 },
    { name: 'Second Floor', prefix: '3', y: 5.1 }
  ];

  // Foyer and stair nodes for Block 1
  b1Floors.forEach((fl, idx) => {
    const foyerId = `b1_foyer_fl${idx}`;
    const stairsId = `b1_stairs_fl${idx}`;
    const corridorCenter = `b1_corr_center_fl${idx}`;

    addNode(foyerId, [11, fl.y, 2], { name: `Block 1 ${fl.name} Foyer` });
    addNode(stairsId, [11, fl.y, 0], { name: `Block 1 ${fl.name} Stairwell` });
    addNode(corridorCenter, [15, fl.y, 2], { name: `Block 1 ${fl.name} Main Hallway` });

    // Connect foyer to corridor & stairs
    addEdge(foyerId, corridorCenter, { hint: `Walk into ${fl.name} central corridor` });
    addEdge(foyerId, stairsId, { hint: `Approach the ${fl.name} staircase` });

    // Vertical stairs between floors
    if (idx > 0) {
      const prevStairs = `b1_stairs_fl${idx - 1}`;
      addEdge(prevStairs, stairsId, {
        isStairs: true,
        hint: `Ascend stairs from ${b1Floors[idx - 1].name} to ${fl.name}`
      });
    }

    // Corridor spine on this floor: Z = +6, +3, 0, -3, -6
    const zOffsets = [6, 3, 0, -3, -6];
    const corrNodes = [];

    zOffsets.forEach((z) => {
      const cId = `b1_corr_${idx}_z${z < 0 ? 'm' + Math.abs(z) : z}`;
      addNode(cId, [15, fl.y, z], { name: `Block 1 ${fl.name} Corridor` });
      corrNodes.push(cId);
    });

    // Link corridor center to corridor segments
    addEdge(corridorCenter, corrNodes[1], { hint: 'Walk down the hallway' }); // z=3
    addEdge(corridorCenter, corrNodes[2], { hint: 'Walk down the hallway' }); // z=0

    // Connect sequential corridor segments along length
    for (let i = 0; i < corrNodes.length - 1; i++) {
      addEdge(corrNodes[i], corrNodes[i + 1], { hint: 'Continue along corridor' });
    }

    // Connect Ground Floor north corridor to outside breezeway
    if (idx === 0) {
      addEdge(corrNodes[4], 'b1_north_exit', { hint: 'Exit through North Breezeway' });
      addEdge('b1_portico', foyerId, { hint: 'Enter Block 1 Main Lobby' });
    }

    // Connect each room on this floor to its corridor node
    for (let i = 0; i < 5; i++) {
      const roomNumWest = `${fl.prefix}0${i + 1}`;
      const roomNumEast = `${fl.prefix}${i + 6 < 10 ? '0' : ''}${i + 6}`;
      const corrId = corrNodes[i];

      const rWest = ROOM_COORDS_BY_ID[`B1-${roomNumWest}`];
      const rEast = ROOM_COORDS_BY_ID[`B1-${roomNumEast}`];

      if (rWest) {
        const westDoorId = `b1_door_${rWest.id}`;
        addNode(westDoorId, rWest.doorway, { name: `Room ${rWest.roomNumber} Doorway` });
        addNode(rWest.id, rWest.position, { name: `Room ${rWest.roomNumber}` });
        addEdge(corrId, westDoorId, { hint: `Turn left to Room ${rWest.roomNumber}` });
        addEdge(westDoorId, rWest.id, { hint: `Enter Room ${rWest.roomNumber}` });
      }

      if (rEast) {
        const eastDoorId = `b1_door_${rEast.id}`;
        addNode(eastDoorId, rEast.doorway, { name: `Room ${rEast.roomNumber} Doorway` });
        addNode(rEast.id, rEast.position, { name: `Room ${rEast.roomNumber}` });
        addEdge(corrId, eastDoorId, { hint: `Turn right to Room ${rEast.roomNumber}` });
        addEdge(eastDoorId, rEast.id, { hint: `Enter Room ${rEast.roomNumber}` });
      }
    }
  });

  // 4. INDOOR GRAPH: BLOCK 2 (3 FLOORS, CORRIDORS, STAIRCASES)
  const b2Floors = [
    { name: 'Ground Floor', prefix: '1', y: 0.5 },
    { name: 'First Floor', prefix: '2', y: 2.8 },
    { name: 'Second Floor', prefix: '3', y: 5.1 }
  ];

  b2Floors.forEach((fl, idx) => {
    const foyerId = `b2_foyer_fl${idx}`;
    const stairsId = `b2_stairs_fl${idx}`;
    const corridorCenter = `b2_corr_center_fl${idx}`;

    addNode(foyerId, [-11, fl.y, 2], { name: `Block 2 ${fl.name} Foyer` });
    addNode(stairsId, [-11, fl.y, 0], { name: `Block 2 ${fl.name} Stairwell` });
    addNode(corridorCenter, [-15, fl.y, 2], { name: `Block 2 ${fl.name} Main Hallway` });

    addEdge(foyerId, corridorCenter, { hint: `Walk into ${fl.name} central corridor` });
    addEdge(foyerId, stairsId, { hint: `Approach the ${fl.name} staircase` });

    if (idx > 0) {
      const prevStairs = `b2_stairs_fl${idx - 1}`;
      addEdge(prevStairs, stairsId, {
        isStairs: true,
        hint: `Ascend stairs from ${b2Floors[idx - 1].name} to ${fl.name}`
      });
    }

    const zOffsets = [6, 3, 0, -3, -6];
    const corrNodes = [];

    zOffsets.forEach((z) => {
      const cId = `b2_corr_${idx}_z${z < 0 ? 'm' + Math.abs(z) : z}`;
      addNode(cId, [-15, fl.y, z], { name: `Block 2 ${fl.name} Corridor` });
      corrNodes.push(cId);
    });

    addEdge(corridorCenter, corrNodes[1], { hint: 'Walk down the hallway' });
    addEdge(corridorCenter, corrNodes[2], { hint: 'Walk down the hallway' });

    for (let i = 0; i < corrNodes.length - 1; i++) {
      addEdge(corrNodes[i], corrNodes[i + 1], { hint: 'Continue along corridor' });
    }

    if (idx === 0) {
      addEdge(corrNodes[4], 'b2_north_exit', { hint: 'Exit through North Breezeway' });
      addEdge('b2_portico', foyerId, { hint: 'Enter Block 2 Main Lobby' });
    }

    for (let i = 0; i < 5; i++) {
      const roomNumEast = `${fl.prefix}${11 + i}`;
      const roomNumWest = `${fl.prefix}${16 + i}`;
      const corrId = corrNodes[i];

      const rEast = ROOM_COORDS_BY_ID[`B2-${roomNumEast}`];
      const rWest = ROOM_COORDS_BY_ID[`B2-${roomNumWest}`];

      if (rEast) {
        const eastDoorId = `b2_door_${rEast.id}`;
        addNode(eastDoorId, rEast.doorway, { name: `Room ${rEast.roomNumber} Doorway` });
        addNode(rEast.id, rEast.position, { name: `Room ${rEast.roomNumber}` });
        addEdge(corrId, eastDoorId, { hint: `Turn right to Room ${rEast.roomNumber}` });
        addEdge(eastDoorId, rEast.id, { hint: `Enter Room ${rEast.roomNumber}` });
      }

      if (rWest) {
        const westDoorId = `b2_door_${rWest.id}`;
        addNode(westDoorId, rWest.doorway, { name: `Room ${rWest.roomNumber} Doorway` });
        addNode(rWest.id, rWest.position, { name: `Room ${rWest.roomNumber}` });
        addEdge(corrId, westDoorId, { hint: `Turn left to Room ${rWest.roomNumber}` });
        addEdge(westDoorId, rWest.id, { hint: `Enter Room ${rWest.roomNumber}` });
      }
    }
  });

  return { nodes, edges };
}

export const CAMPUS_GRAPH = buildCampusGraph();

// ─── DIJKSTRA SHORTEST PATHFINDER ────────────────────────────────────────────────

/**
 * Finds the shortest walkable path between startNodeId and targetNodeId.
 * Returns array of node IDs from start to target.
 */
export function findShortestPath(startNodeId, targetNodeId) {
  const { nodes } = CAMPUS_GRAPH;
  if (!nodes[startNodeId] || !nodes[targetNodeId]) {
    console.warn(`Graph node missing: start="${startNodeId}", target="${targetNodeId}"`);
    return [];
  }

  const distances = {};
  const previous = {};
  const unvisited = new Set(Object.keys(nodes));

  Object.keys(nodes).forEach((id) => {
    distances[id] = Infinity;
    previous[id] = null;
  });
  distances[startNodeId] = 0;

  while (unvisited.size > 0) {
    let current = null;
    let minDist = Infinity;
    for (const id of unvisited) {
      if (distances[id] < minDist) {
        minDist = distances[id];
        current = id;
      }
    }

    if (!current || minDist === Infinity) break;
    if (current === targetNodeId) break;

    unvisited.delete(current);

    const currentNode = nodes[current];
    for (const neighbor of currentNode.neighbors) {
      if (!unvisited.has(neighbor.to)) continue;

      const weight = neighbor.isStairs ? neighbor.distance * 1.5 : neighbor.distance;
      const alt = distances[current] + weight;

      if (alt < distances[neighbor.to]) {
        distances[neighbor.to] = alt;
        previous[neighbor.to] = current;
      }
    }
  }

  const path = [];
  let curr = targetNodeId;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr];
  }

  return path[0] === startNodeId ? path : [];
}

// ─── TURN-BY-TURN INSTRUCTION GENERATOR ──────────────────────────────────────────

/**
 * Converts a raw node path into rich step-by-step human navigation instructions,
 * calculating real-world distances, directional bearing changes, and ETAs.
 */
export function generateTurnByTurnDirections(nodeIds) {
  if (!nodeIds || nodeIds.length < 2) return [];

  const { nodes } = CAMPUS_GRAPH;
  const steps = [];
  let accumulatedDist = 0;

  for (let i = 0; i < nodeIds.length - 1; i++) {
    const uId = nodeIds[i];
    const vId = nodeIds[i + 1];
    const u = nodes[uId];
    const v = nodes[vId];
    if (!u || !v) continue;

    const pU = new THREE.Vector3(...u.position);
    const pV = new THREE.Vector3(...v.position);
    const dist = pU.distanceTo(pV);
    const scaleToRealMeters = 3.2;
    const realMeters = Math.max(2, Math.round(dist * scaleToRealMeters));

    accumulatedDist += realMeters;

    const neighbor = u.neighbors.find((n) => n.to === vId);
    const isStairs = neighbor?.isStairs || Math.abs(pU.y - pV.y) > 1.0;

    let instruction = '';
    let actionType = 'straight';
    let icon = 'arrow-up';

    if (i === 0) {
      actionType = 'start';
      icon = 'map-pin';
      instruction = `Start at ${u.metadata?.name || 'Current Location'}. Head towards ${v.metadata?.name || 'next waypoint'}.`;
    } else if (isStairs) {
      actionType = 'stairs';
      icon = 'chevrons-up';
      const dir = pV.y > pU.y ? 'up' : 'down';
      instruction = `Take the stairs ${dir} towards ${v.metadata?.name || 'next floor'}.`;
    } else if (neighbor?.hint) {
      instruction = neighbor.hint;
      if (instruction.toLowerCase().includes('right')) {
        actionType = 'turn-right';
        icon = 'corner-up-right';
      } else if (instruction.toLowerCase().includes('left')) {
        actionType = 'turn-left';
        icon = 'corner-up-left';
      } else if (instruction.toLowerCase().includes('enter')) {
        actionType = 'enter';
        icon = 'door-open';
      }
    } else {
      if (i > 0) {
        const prevU = nodes[nodeIds[i - 1]];
        const v1 = new THREE.Vector2(pU.x - prevU.position[0], pU.z - prevU.position[2]).normalize();
        const v2 = new THREE.Vector2(pV.x - pU.x, pV.z - pU.z).normalize();
        const angle = Math.atan2(v1.x * v2.y - v1.y * v2.x, v1.x * v2.x + v1.y * v2.y);

        if (angle > 0.4) {
          actionType = 'turn-right';
          icon = 'corner-up-right';
          instruction = `Turn right and walk for ${realMeters}m towards ${v.metadata?.name || 'next hallway'}.`;
        } else if (angle < -0.4) {
          actionType = 'turn-left';
          icon = 'corner-up-left';
          instruction = `Turn left and walk for ${realMeters}m towards ${v.metadata?.name || 'next hallway'}.`;
        } else {
          actionType = 'straight';
          icon = 'arrow-up';
          instruction = `Continue straight for ${realMeters}m along ${v.metadata?.name || 'path'}.`;
        }
      } else {
        instruction = `Walk for ${realMeters}m towards ${v.metadata?.name || 'waypoint'}.`;
      }
    }

    if (i === nodeIds.length - 2) {
      steps.push({
        stepIndex: steps.length + 1,
        nodeFrom: uId,
        nodeTo: vId,
        position: v.position,
        actionType: 'arrive',
        icon: 'flag',
        instruction: `Arrive at destination: ${v.metadata?.name || 'Destination'}.`,
        distanceMeters: realMeters,
        totalDistanceMeters: accumulatedDist
      });
    } else {
      steps.push({
        stepIndex: steps.length + 1,
        nodeFrom: uId,
        nodeTo: vId,
        position: u.position,
        actionType,
        icon,
        instruction,
        distanceMeters: realMeters,
        totalDistanceMeters: accumulatedDist
      });
    }
  }

  return steps;
}

// ─── SMOOTH 3D SPLINE CURVE GENERATOR ───────────────────────────────────────────

/**
 * Creates a smooth CatmullRomCurve3 through the 3D waypoints for jitter-free walker traversal.
 */
export function createSplineFromPath(nodeIds) {
  if (!nodeIds || nodeIds.length < 2) return null;
  const { nodes } = CAMPUS_GRAPH;

  const points = [];
  for (const id of nodeIds) {
    const node = nodes[id];
    if (node) {
      points.push(new THREE.Vector3(node.position[0], node.position[1] + 0.15, node.position[2]));
    }
  }

  if (points.length < 2) return null;
  return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.2);
}

// ─── SPEED & ETA ESTIMATORS ─────────────────────────────────────────────────────

export function calculateETAs(totalMeters) {
  const walkSeconds = Math.max(10, Math.round(totalMeters / 1.4));
  const runSeconds = Math.max(5, Math.round(totalMeters / 3.5));

  const formatTime = (secs) => {
    if (secs < 60) return `${secs}s`;
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
  };

  return {
    walkTimeStr: formatTime(walkSeconds),
    runTimeStr: formatTime(runSeconds),
    walkSeconds,
    runSeconds,
    totalMeters
  };
}

/**
 * Resolves any human selection (landmark ID or room ID or roomNumber) to a graph node ID.
 */
export function resolveToGraphNodeId(target) {
  if (!target) return 'gate_main';

  // Direct node matches
  if (CAMPUS_GRAPH.nodes[target]) return target;

  // Landmark ID matches
  const landmarkMap = {
    'gate-main': 'gate_main',
    'plaza-central': 'plaza_central',
    'b1-entrance': 'b1_portico',
    'b2-entrance': 'b2_portico',
    'library-main': 'library_entry',
    'canteen-main': 'canteen_entry',
    'auditorium-main': 'auditorium_entry',
    'sports-ground': 'sports_entry',
    'hostels-zone': 'hostel_entry',
    'parking-east': 'parking_east',
    'parking-west': 'parking_west'
  };
  if (landmarkMap[target]) return landmarkMap[target];

  // Room ID matches (e.g. "B1-101" or "101")
  if (CAMPUS_GRAPH.nodes[target]) return target;
  if (CAMPUS_GRAPH.nodes[`B1-${target}`]) return `B1-${target}`;
  if (CAMPUS_GRAPH.nodes[`B2-${target}`]) return `B2-${target}`;

  // Check in ROOM_COORDS_BY_ID
  const room = ROOM_COORDS_BY_ID[target];
  if (room && CAMPUS_GRAPH.nodes[room.id]) return room.id;

  return 'gate_main';
}

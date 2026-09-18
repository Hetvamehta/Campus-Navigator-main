/**
 * campusData.js
 * Unified Campus Data Model — Single Source of Truth
 * Saffrony Institute of Technology, Linch, Gujarat
 *
 * This file defines all spatial, hierarchical, and metadata for the
 * entire campus: buildings, floors, rooms, roads, paths, landmarks,
 * and the navigation graph.
 * 100% aligned with campusNavGraph coordinates for seamless navigation.
 */

// ─── COLOR PALETTE ────────────────────────────────────────────────────────────

export const COLORS = {
  // Building exterior colors (brick / institutional warmth)
  block1: { 
    base: '#b85c38', 
    accent: '#e8c170', 
    trim: '#fdfbf7', 
    roof: '#8b4513',
    stone: '#e2d9cc',
    mortar: '#3d1c10',
    windowFrame: '#2c1e14',
    glass: '#6ba3be'
  },
  block2: { 
    base: '#9c4e2e', 
    accent: '#dca870', 
    trim: '#fdfbf7', 
    roof: '#703a10',
    steel: '#334155',
    concrete: '#cbd5e1',
    shutter: '#475569',
    hazard: '#f59e0b'
  },
  library: { 
    base: '#334e68', 
    accent: '#627d98', 
    trim: '#f0f4f8', 
    roof: '#102a43',
    glass: '#93c5fd',
    louver: '#d9e2ec',
    brass: '#d4af37'
  },
  auditorium: { 
    base: '#b06f48', 
    accent: '#e2b868', 
    trim: '#fdf8f0', 
    roof: '#6e4418',
    column: '#f8fafc',
    pediment: '#f1f5f9',
    bronze: '#78350f'
  },
  canteen: { 
    base: '#c85a32', 
    accent: '#f0c4a8', 
    trim: '#fff5ee', 
    roof: '#9e3015',
    timber: '#78350f',
    patio: '#e2e8f0',
    umbrella: '#e11d48'
  },
  hostelBoys: { 
    base: '#52606d', 
    accent: '#829ab1', 
    trim: '#f0f4f8', 
    roof: '#333f48',
    railing: '#475569',
    tank: '#0284c7'
  },
  hostelGirls: { 
    base: '#70536d', 
    accent: '#a3829e', 
    trim: '#f8f0f6', 
    roof: '#483346',
    railing: '#6b4c68',
    tank: '#0284c7'
  },

  // Environment
  grass: '#528542',
  grassDark: '#416f34',
  earth: '#877b62',
  road: '#555555',
  roadMark: '#e2e8f0',
  path: '#c8bda0',
  parking: '#474747',
  water: '#4a90e2',
  sky: '#a8d8ea',

  // Status
  available: '#10b981',
  occupied: '#ef4444',
  event: '#3b82f6',

  // UI
  highlight: '#fbbf24',
  selected: '#2563eb',
  navPath: '#0284c7',
};

// ─── FLOOR HEIGHTS ────────────────────────────────────────────────────────────

export const FLOOR_HEIGHTS = {
  'Ground Floor': 0.5,
  'First Floor': 2.8,
  'Second Floor': 5.1,
};

export const FLOOR_HEIGHT_STEP = 2.3; // distance between floor slabs in world units

// ─── BUILDING DEFINITIONS ─────────────────────────────────────────────────────

export const BUILDINGS = [
  {
    id: 'block-1',
    name: 'Block 1',
    subtitle: 'Computer, IT & Basic Sciences',
    type: 'academic',
    architectureStyle: 'collegiate-brick',
    position: [15, 0, 2],
    dimensions: { width: 12.2, depth: 20.2, floorHeight: FLOOR_HEIGHT_STEP },
    rotation: 0,
    floors: 3,
    floorNames: ['Ground Floor', 'First Floor', 'Second Floor'],
    roomsPerFloor: 10,
    corridorAxis: 'z',
    corridorX: 15,
    colors: 'block1',
    roofType: 'castellated-parapet',
    hasEntrance: true,
    entrancePosition: [8.5, 0.4, 2],
    entranceFacing: 'west',
    features: ['windows-collegiate', 'arched-portico', 'stone-quoins', 'castellated-parapet', 'floor-stringcourses', 'rooftop-hvac'],
  },
  {
    id: 'block-2',
    name: 'Block 2',
    subtitle: 'Mechanical, Civil, Workshops & Labs',
    type: 'academic',
    architectureStyle: 'engineering-terracotta',
    position: [-15, 0, 2],
    dimensions: { width: 12.2, depth: 20.2, floorHeight: FLOOR_HEIGHT_STEP },
    rotation: 0,
    floors: 3,
    floorNames: ['Ground Floor', 'First Floor', 'Second Floor'],
    roomsPerFloor: 10,
    corridorAxis: 'z',
    corridorX: -15,
    colors: 'block2',
    roofType: 'industrial-parapet',
    hasEntrance: true,
    entrancePosition: [-8.5, 0.4, 2],
    entranceFacing: 'east',
    features: ['windows-industrial', 'pilasters', 'highbay-workshops', 'fire-escape', 'rooftop-chiller'],
  },
  {
    id: 'library',
    name: 'Central Library',
    subtitle: 'Books, Digital Library & Study Halls',
    type: 'library',
    architectureStyle: 'modern-academic',
    position: [12, 0, -14],
    dimensions: { width: 9, depth: 11, floorHeight: 2.6 },
    rotation: 0,
    floors: 2,
    floorNames: ['Ground Floor', 'First Floor'],
    colors: 'library',
    roofType: 'skylight-atrium',
    hasEntrance: true,
    entrancePosition: [12, 0.4, -14],
    entranceFacing: 'south',
    features: ['curtain-wall', 'solar-louvers', 'entry-canopy', 'atrium-skylight', 'signage'],
  },
  {
    id: 'auditorium',
    name: 'Auditorium',
    subtitle: 'Cultural Events, Seminars & Convocations',
    type: 'auditorium',
    architectureStyle: 'monumental-cultural',
    position: [0, 0, -12],
    dimensions: { width: 12, depth: 13, floorHeight: 4.2 },
    rotation: 0,
    floors: 1,
    floorNames: ['Ground Floor'],
    colors: 'auditorium',
    roofType: 'barrel-vault',
    hasEntrance: true,
    entrancePosition: [0, 0.4, -12],
    entranceFacing: 'south',
    features: ['ribbed-barrel-vault', 'neoclassical-portico', 'pediment', 'colonnade', 'stepped-wings'],
  },
  {
    id: 'canteen',
    name: 'Canteen',
    subtitle: 'Student Cafeteria & Dining Hall',
    type: 'canteen',
    architectureStyle: 'dining-social',
    position: [-12, 0, -14],
    dimensions: { width: 9, depth: 11, floorHeight: 2.4 },
    rotation: 0,
    floors: 1,
    floorNames: ['Ground Floor'],
    colors: 'canteen',
    roofType: 'terracotta-slanted',
    hasEntrance: true,
    entrancePosition: [-12, 0.4, -14],
    entranceFacing: 'south',
    features: ['panoramic-service-counter', 'terracotta-awning', 'sun-pergola', 'outdoor-terrace', 'kitchen-flue'],
  },
  {
    id: 'hostel-boys',
    name: 'Boys Hostel',
    subtitle: 'Student Residential Block',
    type: 'hostel',
    architectureStyle: 'residential-dormitory',
    position: [-16, 0, -28],
    dimensions: { width: 7.5, depth: 13, floorHeight: 2.4 },
    rotation: 0,
    floors: 3,
    floorNames: ['Ground Floor', 'First Floor', 'Second Floor'],
    colors: 'hostelBoys',
    roofType: 'flat-solar',
    hasEntrance: true,
    entrancePosition: [-16, 0.3, -22],
    entranceFacing: 'south',
    features: ['dorm-balconies', 'solar-panels', 'water-tanks', 'entrance-porch'],
  },
  {
    id: 'hostel-girls',
    name: 'Girls Hostel',
    subtitle: 'Student Residential Block',
    type: 'hostel',
    architectureStyle: 'residential-dormitory',
    position: [-7, 0, -28],
    dimensions: { width: 7.5, depth: 13, floorHeight: 2.4 },
    rotation: 0,
    floors: 3,
    floorNames: ['Ground Floor', 'First Floor', 'Second Floor'],
    colors: 'hostelGirls',
    roofType: 'flat-solar',
    hasEntrance: true,
    entrancePosition: [-7, 0.3, -22],
    entranceFacing: 'south',
    features: ['dorm-balconies', 'solar-panels', 'water-tanks', 'entrance-porch'],
  },
];

export const BUILDING_BY_NAME = {};
BUILDINGS.forEach((b) => {
  BUILDING_BY_NAME[b.name] = b;
});

export const BUILDING_BY_ID = {};
BUILDINGS.forEach((b) => {
  BUILDING_BY_ID[b.id] = b;
});

// ─── ROOM GENERATION ──────────────────────────────────────────────────────────

function generateRooms() {
  const rooms = [];
  const floors = [
    { name: 'Ground Floor', prefix: '1', y: 0.5, yIndex: 0 },
    { name: 'First Floor', prefix: '2', y: 2.8, yIndex: 1 },
    { name: 'Second Floor', prefix: '3', y: 5.1, yIndex: 2 },
  ];

  // Block 1 (East Wing, Center x = 15, Corridor at x = 15)
  floors.forEach((fl) => {
    const zOffsets = [6, 3, 0, -3, -6];
    for (let i = 0; i < 5; i++) {
      const roomNumWest = `${fl.prefix}0${i + 1}`;
      const roomNumEast = `${fl.prefix}${i + 6 < 10 ? '0' : ''}${i + 6}`;

      // West room (facing courtyard)
      rooms.push({
        id: `B1-${roomNumWest}`,
        roomNumber: roomNumWest,
        building: 'Block 1',
        buildingId: 'block-1',
        floor: fl.name,
        floorIndex: fl.yIndex,
        type: getRoomType('Block 1', roomNumWest),
        position: [12.6, fl.y, zOffsets[i]],
        size: { width: 3.8, depth: 2.6 },
        doorPosition: [14.2, fl.y, zOffsets[i]],
        corridorNode: [15, fl.y, zOffsets[i]],
        side: 'west',
      });

      // East room (facing exterior)
      rooms.push({
        id: `B1-${roomNumEast}`,
        roomNumber: roomNumEast,
        building: 'Block 1',
        buildingId: 'block-1',
        floor: fl.name,
        floorIndex: fl.yIndex,
        type: getRoomType('Block 1', roomNumEast),
        position: [17.4, fl.y, zOffsets[i]],
        size: { width: 3.8, depth: 2.6 },
        doorPosition: [15.8, fl.y, zOffsets[i]],
        corridorNode: [15, fl.y, zOffsets[i]],
        side: 'east',
      });
    }
  });

  // Block 2 (West Wing, Center x = -15, Corridor at x = -15)
  floors.forEach((fl) => {
    const zOffsets = [6, 3, 0, -3, -6];
    for (let i = 0; i < 5; i++) {
      const roomNumEast = `${fl.prefix}${11 + i}`;
      const roomNumWest = `${fl.prefix}${16 + i}`;

      // East room (facing courtyard)
      rooms.push({
        id: `B2-${roomNumEast}`,
        roomNumber: roomNumEast,
        building: 'Block 2',
        buildingId: 'block-2',
        floor: fl.name,
        floorIndex: fl.yIndex,
        type: getRoomType('Block 2', roomNumEast),
        position: [-12.6, fl.y, zOffsets[i]],
        size: { width: 3.8, depth: 2.6 },
        doorPosition: [-14.2, fl.y, zOffsets[i]],
        corridorNode: [-15, fl.y, zOffsets[i]],
        side: 'east',
      });

      // West room (facing exterior)
      rooms.push({
        id: `B2-${roomNumWest}`,
        roomNumber: roomNumWest,
        building: 'Block 2',
        buildingId: 'block-2',
        floor: fl.name,
        floorIndex: fl.yIndex,
        type: getRoomType('Block 2', roomNumWest),
        position: [-17.4, fl.y, zOffsets[i]],
        size: { width: 3.8, depth: 2.6 },
        doorPosition: [-15.8, fl.y, zOffsets[i]],
        corridorNode: [-15, fl.y, zOffsets[i]],
        side: 'west',
      });
    }
  });

  return rooms;
}

function getRoomType(building, roomNum) {
  const num = parseInt(roomNum, 10);
  if (num % 100 >= 8 && num % 100 <= 10) return 'laboratory';
  if (num % 100 >= 16 && num % 100 <= 20) return 'laboratory';
  if (num % 100 === 1 || num % 100 === 11) return 'office';
  return 'classroom';
}

export const ALL_ROOMS = generateRooms();

export const ROOMS_BY_ID = {};
ALL_ROOMS.forEach((r) => {
  ROOMS_BY_ID[r.id] = r;
  ROOMS_BY_ID[r.roomNumber] = r;
});

// ─── CAMPUS LANDMARKS ─────────────────────────────────────────────────────────

export const LANDMARKS = [
  { id: 'gate_main', name: 'Main Gate', type: 'entry', position: [0, 0.3, 32], description: 'Main entrance checkpoint' },
  { id: 'parking_east', name: 'East Parking', type: 'parking', position: [9, 0.3, 24], description: 'Two-wheelers and cars' },
  { id: 'parking_west', name: 'West Parking', type: 'parking', position: [-9, 0.3, 24], description: 'Buses and visitors' },
  { id: 'plaza_central', name: 'Central Plaza', type: 'landmark', position: [0, 0.3, 0], description: 'Memorial fountain & roundabout' },
  { id: 'b1_portico', name: 'Block 1 Entrance', type: 'building_entry', position: [8.5, 0.4, 2], building: 'Block 1' },
  { id: 'b2_portico', name: 'Block 2 Entrance', type: 'building_entry', position: [-8.5, 0.4, 2], building: 'Block 2' },
  { id: 'library_entry', name: 'Central Library', type: 'facility', position: [12, 0.4, -14], building: 'Central Library' },
  { id: 'canteen_entry', name: 'Campus Canteen', type: 'facility', position: [-12, 0.4, -14], building: 'Canteen' },
  { id: 'auditorium_entry', name: 'Auditorium', type: 'facility', position: [0, 0.4, -12], building: 'Auditorium' },
  { id: 'sports_entry', name: 'Sports Ground', type: 'sports', position: [14, 0.3, -28], description: 'Turf and courts' },
  { id: 'hostel_entry', name: 'Hostel Complex', type: 'residential', position: [-14, 0.3, -28], description: 'Student residences' },
];

export const LANDMARK_BY_ID = {};
LANDMARKS.forEach((l) => {
  LANDMARK_BY_ID[l.id] = l;
});

// ─── ROADS & PATHS ────────────────────────────────────────────────────────────

export const ROADS = [
  {
    id: 'main-avenue',
    name: 'Central Palm Avenue',
    type: 'road',
    width: 5,
    points: [
      [0, 0.05, 34],
      [0, 0.05, 0],
    ],
  },
  {
    id: 'cross-road',
    name: 'Academic Plaza Road',
    type: 'road',
    width: 4,
    points: [
      [-22, 0.05, 2],
      [22, 0.05, 2],
    ],
  },
  {
    id: 'north-avenue',
    name: 'North Promenade',
    type: 'road',
    width: 3.5,
    points: [
      [0, 0.05, 0],
      [0, 0.05, -24],
    ],
  },
];

export const PATHS = [
  {
    id: 'b1-walkway',
    name: 'Block 1 Walkway',
    type: 'pedestrian',
    width: 2.2,
    points: [
      [0, 0.04, 0],
      [5, 0.04, 1],
      [8.5, 0.04, 2],
    ],
  },
  {
    id: 'b2-walkway',
    name: 'Block 2 Walkway',
    type: 'pedestrian',
    width: 2.2,
    points: [
      [0, 0.04, 0],
      [-5, 0.04, 1],
      [-8.5, 0.04, 2],
    ],
  },
  {
    id: 'library-path',
    name: 'Library Walkway',
    type: 'pedestrian',
    width: 2,
    points: [
      [0, 0.04, -6],
      [6, 0.04, -8],
      [12, 0.04, -14],
    ],
  },
  {
    id: 'canteen-path',
    name: 'Canteen Walkway',
    type: 'pedestrian',
    width: 2,
    points: [
      [0, 0.04, -6],
      [-6, 0.04, -8],
      [-12, 0.04, -14],
    ],
  },
  {
    id: 'sports-path',
    name: 'Sports Path',
    type: 'pedestrian',
    width: 2,
    points: [
      [0, 0.04, -22],
      [14, 0.04, -28],
    ],
  },
  {
    id: 'hostel-path',
    name: 'Hostel Path',
    type: 'pedestrian',
    width: 2,
    points: [
      [0, 0.04, -22],
      [-14, 0.04, -28],
    ],
  },
];

// ─── GARDENS & LANDSCAPE ──────────────────────────────────────────────────────

export const GARDENS = [
  { id: 'central-roundabout', name: 'Memorial Fountain', position: [0, 0, 0], radius: 4.5, type: 'circular' },
  { id: 'north-garden', name: 'Academic Garden', position: [0, 0, -6], size: [8, 5], type: 'rectangular' },
  { id: 'east-lawn', name: 'Block 1 Frontage Lawn', position: [7, 0, 8], size: [6, 8], type: 'rectangular' },
  { id: 'west-lawn', name: 'Block 2 Frontage Lawn', position: [-7, 0, 8], size: [6, 8], type: 'rectangular' },
];

// ─── PARKING AREAS ────────────────────────────────────────────────────────────

export const PARKING_AREAS = [
  { id: 'parking-east', position: [9, 0.03, 24], size: [8, 6], stallCount: 10 },
  { id: 'parking-west', position: [-9, 0.03, 24], size: [8, 6], stallCount: 10 },
];

// ─── SPORTS AREA ──────────────────────────────────────────────────────────────

export const SPORTS_AREAS = [
  {
    id: 'sports-field',
    name: 'Sports Grounds',
    position: [14, 0.02, -28],
    size: [14, 12],
    type: 'multi-sport',
  },
];

// ─── TREE POSITIONS ───────────────────────────────────────────────────────────

export const TREE_POSITIONS = [
  // Along Palm Avenue
  { position: [2.8, 0, 30], type: 'palm', scale: 0.95 },
  { position: [-2.8, 0, 30], type: 'palm', scale: 0.95 },
  { position: [2.8, 0, 22], type: 'palm', scale: 1.0 },
  { position: [-2.8, 0, 22], type: 'palm', scale: 1.0 },
  { position: [2.8, 0, 14], type: 'palm', scale: 1.05 },
  { position: [-2.8, 0, 14], type: 'palm', scale: 1.0 },
  { position: [2.8, 0, 6], type: 'palm', scale: 0.9 },
  { position: [-2.8, 0, 6], type: 'palm', scale: 0.9 },

  // Entrance & Parking trees
  { position: [14, 0, 26], type: 'round', scale: 1.0 },
  { position: [14, 0, 21], type: 'round', scale: 0.9 },
  { position: [-14, 0, 26], type: 'round', scale: 1.0 },
  { position: [-14, 0, 21], type: 'round', scale: 0.9 },
  { position: [8, 0, 28], type: 'conical', scale: 0.95 },
  { position: [-8, 0, 28], type: 'conical', scale: 0.95 },

  // Central garden & Courtyard
  { position: [5.0, 0, -3], type: 'round', scale: 1.1 },
  { position: [-5.0, 0, -3], type: 'round', scale: 1.1 },
  { position: [5.5, 0, -11], type: 'round', scale: 0.95 },
  { position: [-5.5, 0, -11], type: 'round', scale: 0.95 },
  { position: [0, 0, -11], type: 'round', scale: 0.85 },

  // Around Library & Canteen
  { position: [18, 0, -14], type: 'round', scale: 1.0 },
  { position: [18, 0, -18], type: 'round', scale: 0.85 },
  { position: [-18, 0, -14], type: 'round', scale: 1.0 },
  { position: [-18, 0, -18], type: 'round', scale: 0.85 },
  { position: [7, 0, -18], type: 'conical', scale: 1.1 },
  { position: [-7, 0, -18], type: 'conical', scale: 1.1 },

  // Block 1 & 2 perimeters
  { position: [22, 0, 8], type: 'round', scale: 0.9 },
  { position: [22, 0, 2], type: 'round', scale: 1.0 },
  { position: [22, 0, -4], type: 'round', scale: 0.9 },
  { position: [-22, 0, 8], type: 'round', scale: 0.9 },
  { position: [-22, 0, 2], type: 'round', scale: 1.0 },
  { position: [-22, 0, -4], type: 'round', scale: 0.9 },

  // Sports complex perimeter
  { position: [24, 0, -22], type: 'conical', scale: 1.05 },
  { position: [24, 0, -28], type: 'conical', scale: 1.0 },
  { position: [24, 0, -34], type: 'conical', scale: 0.95 },
  { position: [4, 0, -34], type: 'conical', scale: 1.0 },
  { position: [14, 0, -35], type: 'round', scale: 0.85 },

  // Hostels perimeter
  { position: [-22, 0, -24], type: 'round', scale: 0.95 },
  { position: [-22, 0, -30], type: 'round', scale: 0.9 },
  { position: [-10, 0, -35], type: 'round', scale: 0.9 },
  { position: [-2, 0, -35], type: 'conical', scale: 0.9 },
];

// ─── ZOOM LEVELS ──────────────────────────────────────────────────────────────

export const ZOOM_LEVELS = {
  CAMPUS: { min: 0, max: 22, label: 'Campus Overview' },
  AREA: { min: 22, max: 45, label: 'Building Area' },
  BUILDING: { min: 45, max: 80, label: 'Building View' },
  FLOOR: { min: 80, max: 140, label: 'Floor View' },
  ROOM: { min: 140, max: 210, label: 'Room View' },
  INTERIOR: { min: 210, max: 300, label: 'Interior View' },
};

export function getZoomLevel(zoom) {
  if (zoom < ZOOM_LEVELS.AREA.min) return 'CAMPUS';
  if (zoom < ZOOM_LEVELS.BUILDING.min) return 'AREA';
  if (zoom < ZOOM_LEVELS.FLOOR.min) return 'BUILDING';
  if (zoom < ZOOM_LEVELS.ROOM.min) return 'FLOOR';
  if (zoom < ZOOM_LEVELS.INTERIOR.min) return 'ROOM';
  return 'INTERIOR';
}

// ─── SEARCH INDEX ─────────────────────────────────────────────────────────────

export function buildSearchIndex() {
  const index = [];

  // Buildings
  BUILDINGS.forEach((b) => {
    index.push({
      id: b.id,
      name: b.name,
      subtitle: b.subtitle,
      type: 'building',
      building: b.name,
      floor: null,
      position: b.position,
      searchText: `${b.name} ${b.subtitle}`.toLowerCase(),
    });
  });

  // Rooms
  ALL_ROOMS.forEach((r) => {
    index.push({
      id: r.id,
      name: `Room ${r.roomNumber}`,
      subtitle: `${r.building} — ${r.floor}`,
      type: r.type,
      building: r.building,
      floor: r.floor,
      position: r.position,
      searchText: `${r.id} ${r.roomNumber} ${r.building} ${r.floor} ${r.type}`.toLowerCase(),
    });
  });

  // Landmarks
  LANDMARKS.forEach((l) => {
    index.push({
      id: l.id,
      name: l.name,
      subtitle: l.description || '',
      type: l.type,
      building: l.building || 'Outdoor',
      floor: null,
      position: l.position,
      searchText: `${l.name} ${l.description || ''}`.toLowerCase(),
    });
  });

  return index;
}

export const SEARCH_INDEX = buildSearchIndex();

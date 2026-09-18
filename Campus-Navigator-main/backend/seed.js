/**
 * seed.js — Populate the SQLite database from the existing data.json file.
 * Run once: node seed.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import {
  clearAllData,
  insertClassroom,
  createEvent,
  createIssue,
  createLog,
  createUser
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

console.log('🌱 Seeding Campus Navigator database...\n');

// Clear existing data
clearAllData();
console.log('  ✓ Cleared existing data');

// ─── Seed Users ──────────────────────────────────────────────────────────────────
const SALT_ROUNDS = 10;
const defaultUsers = [
  { email: 'admin@saffrony.edu.in', password: '1234', role: 'admin', name: 'System Admin' },
  { email: 'faculty@saffrony.edu.in', password: '1234', role: 'faculty', name: 'Dr. Shah' },
  { email: 'maintenance@saffrony.edu.in', password: '1234', role: 'maintenance', name: 'Support Team' },
  { email: 'student@saffrony.edu.in', password: '1234', role: 'student', name: 'Demo Student' }
];

for (const user of defaultUsers) {
  const password_hash = bcrypt.hashSync(user.password, SALT_ROUNDS);
  createUser({ email: user.email, password_hash, role: user.role, name: user.name });
}
console.log(`  ✓ Seeded ${defaultUsers.length} user accounts`);

// ─── Seed from data.json ─────────────────────────────────────────────────────────
let data;
try {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  data = JSON.parse(raw);
} catch (err) {
  console.error('  ✗ Could not read data.json:', err.message);
  console.log('  Seeding complete (users only).\n');
  process.exit(0);
}

// Classrooms
if (data.classrooms && Array.isArray(data.classrooms)) {
  for (const classroom of data.classrooms) {
    insertClassroom(classroom);
  }
  console.log(`  ✓ Seeded ${data.classrooms.length} classrooms with equipment`);
}

// Events
if (data.events && Array.isArray(data.events)) {
  for (const event of data.events) {
    createEvent({
      id: event.id,
      title: event.title || '',
      room: event.room || '',
      building: event.building || '',
      floor: event.floor || '',
      date: event.date || '',
      time: event.time || '',
      duration: event.duration || '',
      organizer: event.organizer || '',
      description: event.description || ''
    });
  }
  console.log(`  ✓ Seeded ${data.events.length} events`);
}

// Issues
if (data.issues && Array.isArray(data.issues)) {
  for (const issue of data.issues) {
    createIssue({
      id: issue.id,
      roomId: issue.roomId || '',
      roomNumber: issue.roomNumber || '',
      equipment: issue.equipment || '',
      description: issue.description || '',
      photoUrl: issue.photoUrl || null,
      status: issue.status || 'Pending Maintenance',
      createdAt: issue.createdAt || new Date().toISOString()
    });
  }
  console.log(`  ✓ Seeded ${data.issues.length} issues`);
}

// Logs
if (data.logs && Array.isArray(data.logs)) {
  for (const log of data.logs) {
    createLog({
      id: log.id,
      email: log.email || '',
      role: log.role || '',
      timestamp: log.timestamp || ''
    });
  }
  console.log(`  ✓ Seeded ${data.logs.length} audit logs`);
}

console.log('\n✅ Database seeding complete! File: campus.db\n');

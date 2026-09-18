import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'campus.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Schema Creation ───────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'faculty', 'maintenance', 'student')),
    name TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS classrooms (
    id TEXT PRIMARY KEY,
    roomNumber TEXT NOT NULL,
    building TEXT NOT NULL,
    floor TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available',
    currentActivity TEXT DEFAULT 'No Class',
    facultyName TEXT DEFAULT '',
    startTime TEXT DEFAULT '',
    endTime TEXT DEFAULT '',
    capacity TEXT DEFAULT '60 Students',
    department TEXT DEFAULT '',
    lastUpdated TEXT DEFAULT '',
    studentType TEXT DEFAULT '',
    semester TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS equipment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    classroom_id TEXT NOT NULL,
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Working',
    icon TEXT DEFAULT '✅',
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    room TEXT,
    building TEXT,
    floor TEXT,
    date TEXT,
    time TEXT,
    duration TEXT,
    organizer TEXT,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS issues (
    id TEXT PRIMARY KEY,
    roomId TEXT,
    roomNumber TEXT,
    equipment TEXT,
    description TEXT,
    photoUrl TEXT,
    status TEXT DEFAULT 'Pending Maintenance',
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS logs (
    id TEXT PRIMARY KEY,
    email TEXT,
    role TEXT,
    timestamp TEXT
  );
`);

// ─── Prepared Statements ────────────────────────────────────────────────────────

// Users
const stmtGetUserByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
const stmtInsertUser = db.prepare(
  'INSERT INTO users (email, password_hash, role, name) VALUES (@email, @password_hash, @role, @name)'
);

// Classrooms
const stmtGetAllClassrooms = db.prepare('SELECT * FROM classrooms');
const stmtGetClassroomById = db.prepare('SELECT * FROM classrooms WHERE id = ?');
const stmtGetEquipmentByClassroom = db.prepare('SELECT * FROM equipment WHERE classroom_id = ?');
const stmtUpdateClassroom = db.prepare(`
  UPDATE classrooms SET
    status = @status,
    currentActivity = @currentActivity,
    facultyName = @facultyName,
    startTime = @startTime,
    endTime = @endTime,
    studentType = @studentType,
    semester = @semester,
    lastUpdated = @lastUpdated
  WHERE id = @id
`);
const stmtDeleteEquipment = db.prepare('DELETE FROM equipment WHERE classroom_id = ?');
const stmtInsertEquipment = db.prepare(
  'INSERT INTO equipment (classroom_id, name, status, icon) VALUES (@classroom_id, @name, @status, @icon)'
);

// Events
const stmtGetAllEvents = db.prepare('SELECT * FROM events');
const stmtInsertEvent = db.prepare(
  'INSERT INTO events (id, title, room, building, floor, date, time, duration, organizer, description) VALUES (@id, @title, @room, @building, @floor, @date, @time, @duration, @organizer, @description)'
);

// Issues
const stmtGetAllIssues = db.prepare('SELECT * FROM issues');
const stmtGetIssueById = db.prepare('SELECT * FROM issues WHERE id = ?');
const stmtInsertIssue = db.prepare(
  'INSERT INTO issues (id, roomId, roomNumber, equipment, description, photoUrl, status, createdAt) VALUES (@id, @roomId, @roomNumber, @equipment, @description, @photoUrl, @status, @createdAt)'
);
const stmtUpdateIssueStatus = db.prepare('UPDATE issues SET status = @status WHERE id = @id');

// Logs
const stmtGetAllLogs = db.prepare('SELECT * FROM logs ORDER BY timestamp DESC LIMIT 100');
const stmtInsertLog = db.prepare(
  'INSERT INTO logs (id, email, role, timestamp) VALUES (@id, @email, @role, @timestamp)'
);

// Update single equipment status
const stmtUpdateEquipmentStatus = db.prepare(
  'UPDATE equipment SET status = @status, icon = @icon WHERE classroom_id = @classroom_id AND name = @name'
);

// ─── Query Helpers ──────────────────────────────────────────────────────────────

/**
 * Attach equipment array to a classroom row, matching the original JSON shape.
 */
function attachEquipment(classroom) {
  if (!classroom) return null;
  const equip = stmtGetEquipmentByClassroom.all(classroom.id);
  return {
    ...classroom,
    equipment: equip.map(e => ({ name: e.name, status: e.status, icon: e.icon }))
  };
}

// ── Users ────────────────────────────────────────────────────────────────────────

export function getUserByEmail(email) {
  return stmtGetUserByEmail.get(email);
}

export function createUser({ email, password_hash, role, name }) {
  return stmtInsertUser.run({ email, password_hash, role, name });
}

// ── Classrooms ───────────────────────────────────────────────────────────────────

export function getClassrooms() {
  const rows = stmtGetAllClassrooms.all();
  return rows.map(attachEquipment);
}

export function getClassroomById(id) {
  const row = stmtGetClassroomById.get(id);
  return attachEquipment(row);
}

export function updateClassroom(id, fields) {
  const existing = stmtGetClassroomById.get(id);
  if (!existing) return null;

  const merged = {
    id,
    status: fields.status ?? existing.status,
    currentActivity: fields.currentActivity ?? existing.currentActivity,
    facultyName: fields.facultyName ?? existing.facultyName,
    startTime: fields.startTime ?? existing.startTime,
    endTime: fields.endTime ?? existing.endTime,
    studentType: fields.studentType ?? existing.studentType,
    semester: fields.semester ?? existing.semester,
    lastUpdated: new Date().toLocaleString()
  };

  stmtUpdateClassroom.run(merged);

  // Replace equipment if provided
  if (fields.equipment && Array.isArray(fields.equipment)) {
    stmtDeleteEquipment.run(id);
    for (const eq of fields.equipment) {
      stmtInsertEquipment.run({
        classroom_id: id,
        name: eq.name,
        status: eq.status || 'Working',
        icon: eq.icon || '✅'
      });
    }
  }

  return getClassroomById(id);
}

export function updateEquipmentStatus(classroomId, equipmentName, status, icon) {
  stmtUpdateEquipmentStatus.run({
    classroom_id: classroomId,
    name: equipmentName,
    status,
    icon
  });
}

// ── Events ───────────────────────────────────────────────────────────────────────

export function getEvents() {
  return stmtGetAllEvents.all();
}

export function createEvent(event) {
  stmtInsertEvent.run(event);
  return event;
}

// ── Issues ───────────────────────────────────────────────────────────────────────

export function getIssues() {
  return stmtGetAllIssues.all();
}

export function getIssueById(id) {
  return stmtGetIssueById.get(id);
}

export function createIssue(issue) {
  stmtInsertIssue.run(issue);
  return issue;
}

export function updateIssueStatusInDb(id, status) {
  stmtUpdateIssueStatus.run({ id, status });
  return getIssueById(id);
}

// ── Logs ─────────────────────────────────────────────────────────────────────────

export function getLogs() {
  return stmtGetAllLogs.all();
}

export function createLog(log) {
  stmtInsertLog.run(log);
  return log;
}

// ── Seed Helpers (used by seed.js) ───────────────────────────────────────────────

export function insertClassroom(classroom) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO classrooms (id, roomNumber, building, floor, status, currentActivity, facultyName, startTime, endTime, capacity, department, lastUpdated, studentType, semester)
    VALUES (@id, @roomNumber, @building, @floor, @status, @currentActivity, @facultyName, @startTime, @endTime, @capacity, @department, @lastUpdated, @studentType, @semester)
  `);
  stmt.run({
    id: classroom.id,
    roomNumber: classroom.roomNumber || '',
    building: classroom.building || '',
    floor: classroom.floor || '',
    status: classroom.status || 'Available',
    currentActivity: classroom.currentActivity || 'No Class',
    facultyName: classroom.facultyName || '',
    startTime: classroom.startTime || '',
    endTime: classroom.endTime || '',
    capacity: classroom.capacity || '60 Students',
    department: classroom.department || '',
    lastUpdated: classroom.lastUpdated || '',
    studentType: classroom.studentType || '',
    semester: classroom.semester || ''
  });

  // Insert equipment
  if (classroom.equipment && Array.isArray(classroom.equipment)) {
    stmtDeleteEquipment.run(classroom.id);
    for (const eq of classroom.equipment) {
      stmtInsertEquipment.run({
        classroom_id: classroom.id,
        name: eq.name,
        status: eq.status || 'Working',
        icon: eq.icon || '✅'
      });
    }
  }
}

export function clearAllData() {
  db.exec('DELETE FROM equipment');
  db.exec('DELETE FROM classrooms');
  db.exec('DELETE FROM events');
  db.exec('DELETE FROM issues');
  db.exec('DELETE FROM logs');
  db.exec('DELETE FROM users');
}

export default db;

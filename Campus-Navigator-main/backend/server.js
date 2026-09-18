import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import {
  getClassrooms,
  getClassroomById,
  updateClassroom,
  updateEquipmentStatus,
  getEvents,
  createEvent,
  getIssues,
  getIssueById,
  createIssue,
  updateIssueStatusInDb,
  getLogs,
  createLog,
  getUserByEmail,
  createUser
} from './db.js';
import { authenticateToken, authorizeRoles, generateToken } from './auth.js';

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// ─── Auth Routes ─────────────────────────────────────────────────────────────────

// POST /api/auth/login — Authenticate user, return JWT
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  let user = getUserByEmail(email.toLowerCase().trim());

  // Auto-register as student if user doesn't exist (preserves original behavior)
  if (!user) {
    const SALT_ROUNDS = 10;
    const password_hash = bcrypt.hashSync(password, SALT_ROUNDS);
    const name = email.split('@')[0];
    try {
      createUser({ email: email.toLowerCase().trim(), password_hash, role: 'student', name });
      user = getUserByEmail(email.toLowerCase().trim());
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create account.' });
    }
  } else {
    // Verify password
    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
  }

  // Generate JWT
  const token = generateToken(user);

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    }
  });
});

// GET /api/auth/me — Get current user from token (session restoration)
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = getUserByEmail(req.user.email);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name
  });
});

// ─── Public Routes (no auth required) ────────────────────────────────────────────

// GET /api/classrooms — Get all classrooms with equipment
app.get('/api/classrooms', (req, res) => {
  try {
    const classrooms = getClassrooms();
    res.json(classrooms);
  } catch (err) {
    console.error('Error fetching classrooms:', err);
    res.status(500).json({ error: 'Failed to fetch classrooms.' });
  }
});

// GET /api/classroom/:id — Get a single classroom by ID
app.get('/api/classroom/:id', (req, res) => {
  const classroom = getClassroomById(req.params.id);
  if (!classroom) {
    return res.status(404).json({ error: 'Classroom not found.' });
  }
  res.json(classroom);
});

// GET /api/events — Get all events
app.get('/api/events', (req, res) => {
  try {
    const events = getEvents();
    res.json(events);
  } catch (err) {
    console.error('Error fetching events:', err);
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
});

// ─── Protected Routes ────────────────────────────────────────────────────────────

// PUT /api/classroom/:id/status — Update classroom status (faculty or admin only)
app.put('/api/classroom/:id/status',
  authenticateToken,
  authorizeRoles('faculty', 'admin'),
  (req, res) => {
    const { status, currentActivity, facultyName, startTime, endTime, studentType, semester, equipment } = req.body;

    const existing = getClassroomById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Classroom not found.' });
    }

    const updated = updateClassroom(req.params.id, {
      status,
      currentActivity,
      facultyName,
      startTime,
      endTime,
      studentType,
      semester,
      equipment
    });

    if (updated) {
      res.json(updated);
    } else {
      res.status(500).json({ error: 'Failed to update classroom.' });
    }
  }
);

// GET /api/issues — Get all issues (faculty, maintenance, or admin)
app.get('/api/issues',
  authenticateToken,
  authorizeRoles('faculty', 'maintenance', 'admin'),
  (req, res) => {
    try {
      const issues = getIssues();
      res.json(issues);
    } catch (err) {
      console.error('Error fetching issues:', err);
      res.status(500).json({ error: 'Failed to fetch issues.' });
    }
  }
);

// POST /api/issues — Create a new issue (any authenticated user)
app.post('/api/issues',
  authenticateToken,
  (req, res) => {
    const { roomId, roomNumber, equipment, description, photoUrl } = req.body;

    const newIssue = {
      id: 'issue-' + Date.now(),
      roomId: roomId || '',
      roomNumber: roomNumber || '',
      equipment: equipment || '',
      description: description || '',
      photoUrl: photoUrl || null,
      status: 'Pending Maintenance',
      createdAt: new Date().toISOString()
    };

    try {
      createIssue(newIssue);

      // Update equipment status to 'Not Working'
      if (roomId && equipment) {
        updateEquipmentStatus(roomId, equipment, 'Not Working', '🔴');
      }

      res.json(newIssue);
    } catch (err) {
      console.error('Error creating issue:', err);
      res.status(500).json({ error: 'Failed to create issue.' });
    }
  }
);

// PUT /api/issues/:id/status — Update issue status (maintenance or admin)
app.put('/api/issues/:id/status',
  authenticateToken,
  authorizeRoles('maintenance', 'admin'),
  (req, res) => {
    const { status } = req.body;
    const issue = getIssueById(req.params.id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found.' });
    }

    try {
      // If resolved, fix the equipment status back to Working
      if (status === 'Resolved' && issue.roomId && issue.equipment) {
        updateEquipmentStatus(issue.roomId, issue.equipment, 'Working', '✅');
      }

      const updated = updateIssueStatusInDb(req.params.id, status);
      res.json(updated);
    } catch (err) {
      console.error('Error updating issue:', err);
      res.status(500).json({ error: 'Failed to update issue.' });
    }
  }
);

// PUT /api/equipment/status — Update equipment condition directly (maintenance or admin)
app.put('/api/equipment/status',
  authenticateToken,
  authorizeRoles('maintenance', 'admin'),
  (req, res) => {
    const { roomId, equipmentName, status } = req.body;
    if (!roomId || !equipmentName || !status) {
      return res.status(400).json({ error: 'roomId, equipmentName, and status are required.' });
    }

    try {
      const icon = status === 'Working' ? '✅' : status === 'Not Working' ? '🔴' : '⚠';
      updateEquipmentStatus(roomId, equipmentName, status, icon);

      // If status marked as Working, auto-resolve any open tickets for this equipment in this room
      if (status === 'Working') {
        const issues = getIssues();
        const matchingIssues = issues.filter(
          i => i.roomId === roomId && i.equipment === equipmentName && i.status === 'Pending Maintenance'
        );
        for (const iss of matchingIssues) {
          updateIssueStatusInDb(iss.id, 'Resolved');
        }
      }

      const updatedClassroom = getClassroomById(roomId);
      res.json({ success: true, classroom: updatedClassroom });
    } catch (err) {
      console.error('Error updating equipment status:', err);
      res.status(500).json({ error: 'Failed to update equipment status.' });
    }
  }
);

// GET /api/logs — Get auth audit logs (admin only)
app.get('/api/logs',
  authenticateToken,
  authorizeRoles('admin'),
  (req, res) => {
    try {
      const logs = getLogs();
      res.json(logs);
    } catch (err) {
      console.error('Error fetching logs:', err);
      res.status(500).json({ error: 'Failed to fetch logs.' });
    }
  }
);

// POST /api/logs — Create an auth log entry (any authenticated user)
app.post('/api/logs',
  authenticateToken,
  (req, res) => {
    const { email, role, timestamp } = req.body;

    const newLog = {
      id: 'log-' + Date.now(),
      email: email || '',
      role: role || '',
      timestamp: timestamp || new Date().toISOString()
    };

    try {
      createLog(newLog);
      res.json(newLog);
    } catch (err) {
      console.error('Error creating log:', err);
      res.status(500).json({ error: 'Failed to create log.' });
    }
  }
);

// ─── Legacy Mock Login (kept for backward compatibility during transition) ────────
app.post('/api/login', (req, res) => {
  res.status(301).json({
    error: 'This endpoint is deprecated. Use POST /api/auth/login instead.'
  });
});

// ─── Start Server ────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚀 Backend server is running on http://localhost:${PORT}`);
  console.log(`   Auth endpoint:  POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   Database:       SQLite (campus.db)`);
  console.log(`   CORS origin:    ${process.env.CORS_ORIGIN || 'http://localhost:5173'}\n`);
});

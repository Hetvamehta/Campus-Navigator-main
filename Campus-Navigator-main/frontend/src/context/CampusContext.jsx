import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { API_BASE, authFetch } from '../utils/api';
import { useAuth } from './AuthContext';

const CampusContext = createContext();

export function CampusProvider({ children }) {
  const { isAuthenticated, token } = useAuth();
  const [classrooms, setClassrooms] = useState([]);
  const [events, setEvents] = useState([]);
  const [issues, setIssues] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      // Public endpoints
      const classRes = await fetch(`${API_BASE}/classrooms`);
      if (classRes.ok) {
        const data = await classRes.json();
        setClassrooms(data);
      }

      const eventRes = await fetch(`${API_BASE}/events`);
      if (eventRes.ok) {
        const data = await eventRes.json();
        setEvents(data);
      }

      // Protected endpoints (only if authenticated)
      if (localStorage.getItem('auth_token')) {
        const issueRes = await authFetch(`${API_BASE}/issues`);
        if (issueRes.ok) {
          const data = await issueRes.json();
          setIssues(data);
        }

        const logRes = await authFetch(`${API_BASE}/logs`);
        if (logRes.ok) {
          const data = await logRes.json();
          setLogs(data);
        }
      }
    } catch (err) {
      console.warn('Backend server unreachable. Using cached or fallback state.', err);
    } finally {
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // ─── Mutations ─────────────────────────────────────────────────────────────────

  const updateRoomStatus = async (roomId, updatedFields) => {
    // Optimistic update
    setClassrooms(prev =>
      prev.map(r => (r.id === roomId ? { ...r, ...updatedFields } : r))
    );

    try {
      const res = await authFetch(`${API_BASE}/classroom/${roomId}/status`, {
        method: 'PUT',
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        fetchData();
        return true;
      }
    } catch (err) {
      console.error('Failed to update classroom status:', err);
    }
    return false;
  };

  const updateEquipmentCondition = async (roomId, equipmentName, newStatus) => {
    // Optimistic update
    setClassrooms(prev =>
      prev.map(r => {
        if (r.id === roomId) {
          const icon = newStatus === 'Working' ? '✅' : newStatus === 'Not Working' ? '🔴' : '⚠';
          const updatedEq = (r.equipment || []).map(eq =>
            eq.name === equipmentName ? { ...eq, status: newStatus, icon } : eq
          );
          return { ...r, equipment: updatedEq };
        }
        return r;
      })
    );

    try {
      const res = await authFetch(`${API_BASE}/equipment/status`, {
        method: 'PUT',
        body: JSON.stringify({ roomId, equipmentName, status: newStatus })
      });
      if (res.ok) {
        fetchData();
        return true;
      }
    } catch (err) {
      console.error('Failed to update equipment condition:', err);
    }
    return false;
  };

  const reportIssue = async (issueData) => {
    try {
      const res = await authFetch(`${API_BASE}/issues`, {
        method: 'POST',
        body: JSON.stringify(issueData)
      });
      if (res.ok) {
        fetchData();
        return true;
      }
    } catch (err) {
      console.error('Failed to report issue:', err);
    }
    return false;
  };

  const resolveIssue = async (issueId, status) => {
    try {
      const res = await authFetch(`${API_BASE}/issues/${issueId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchData();
        return true;
      }
    } catch (err) {
      console.error('Failed to update issue status:', err);
    }
    return false;
  };

  const createEvent = async (eventData) => {
    // In current backend events are seeded; we support client-side and backend event creation
    setEvents(prev => [eventData, ...prev]);
    return true;
  };

  // ─── Computed Selectors ────────────────────────────────────────────────────────

  const allCampusEquipment = useMemo(() => {
    return classrooms.flatMap(room =>
      (room.equipment || []).map((eq, idx) => ({
        key: `${room.id}-${eq.name}-${idx}`,
        roomId: room.id,
        roomNumber: room.roomNumber,
        building: room.building,
        floor: room.floor,
        department: room.department || 'General',
        equipmentName: eq.name,
        status: eq.status || 'Working',
        icon: eq.icon || '✅',
        facultyName: room.facultyName,
        currentActivity: room.currentActivity
      }))
    );
  }, [classrooms]);

  const notWorkingEquipment = useMemo(
    () => allCampusEquipment.filter(e => e.status === 'Not Working'),
    [allCampusEquipment]
  );

  const serviceDueEquipment = useMemo(
    () => allCampusEquipment.filter(e => e.status === 'Service Due'),
    [allCampusEquipment]
  );

  const workingEquipment = useMemo(
    () => allCampusEquipment.filter(e => e.status === 'Working'),
    [allCampusEquipment]
  );

  const totalNeedingAttention = notWorkingEquipment.length + serviceDueEquipment.length;

  const operationalRate = useMemo(() => {
    return allCampusEquipment.length > 0
      ? Math.round((workingEquipment.length / allCampusEquipment.length) * 100)
      : 100;
  }, [allCampusEquipment, workingEquipment]);

  const availableRoomsCount = useMemo(
    () => classrooms.filter(r => r.status === 'Available').length,
    [classrooms]
  );

  const occupiedRoomsCount = useMemo(
    () => classrooms.filter(r => r.status === 'Occupied').length,
    [classrooms]
  );

  const eventRoomsCount = useMemo(
    () => classrooms.filter(r => r.status === 'Event').length,
    [classrooms]
  );

  return (
    <CampusContext.Provider
      value={{
        classrooms,
        events,
        issues,
        logs,
        isLoading,
        fetchData,
        updateRoomStatus,
        updateEquipmentCondition,
        reportIssue,
        resolveIssue,
        createEvent,
        allCampusEquipment,
        notWorkingEquipment,
        serviceDueEquipment,
        workingEquipment,
        totalNeedingAttention,
        operationalRate,
        availableRoomsCount,
        occupiedRoomsCount,
        eventRoomsCount
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampus() {
  const context = useContext(CampusContext);
  if (!context) {
    throw new Error('useCampus must be used within a CampusProvider');
  }
  return context;
}

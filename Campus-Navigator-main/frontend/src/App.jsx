import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import CampusMap from './pages/CampusMap';
import ClassroomDetails from './pages/ClassroomDetails';
import Events from './pages/Events';
import About from './pages/About';
import Login from './pages/Login';
import FacultyDashboard from './pages/FacultyDashboard';
import MaintenanceDashboard from './pages/MaintenanceDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';
import PrivacyPolicy from './PrivacyPolicy';
import TermsAndConditions from './TermsAndConditions';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />
        <Route path="map" element={<CampusMap />} />
        <Route path="events" element={<Events />} />
        <Route path="about" element={<About />} />
        <Route path="room/:id" element={<ClassroomDetails />} />
        <Route path="login" element={<Login />} />
        <Route path="privacy" element={<PrivacyPolicy />} />
        <Route path="terms" element={<TermsAndConditions />} />

        {/* Protected Faculty & Admin Route */}
        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin', 'faculty']}>
              <FacultyDashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected Maintenance & Admin Route */}
        <Route
          path="maintenance"
          element={
            <ProtectedRoute allowedRoles={['admin', 'maintenance']}>
              <MaintenanceDashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Only Route */}
        <Route
          path="admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* 404 Catch-All */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

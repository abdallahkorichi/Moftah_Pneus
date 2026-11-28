import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import HomePage from './pages/public/HomePage';
import CataloguePage from './pages/public/CataloguePage';
import RegisterPage from './pages/public/RegisterPage';

// Admin Pages
import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import RegistrationsPage from './pages/admin/RegistrationsPage';
import TyreCataloguePage from './pages/admin/TyreCataloguePage';
import PeriodsPage from './pages/admin/PeriodsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import SettingsPage from './pages/admin/SettingsPage';

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogue" element={<CataloguePage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Admin Authentication */}
      <Route path="/admin/login" element={<LoginPage />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="registrations" element={<RegistrationsPage />} />
        <Route path="tyres" element={<TyreCataloguePage />} />
        <Route path="periods" element={<PeriodsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        {/* Owner-only Admin Management */}
        <Route
          path="users"
          element={
            <ProtectedRoute ownerOnly>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

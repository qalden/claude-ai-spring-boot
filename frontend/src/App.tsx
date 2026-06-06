import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { LoginPage } from '@/features/auth/LoginPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { PersonListPage } from '@/features/persons/PersonListPage';
import { PersonDetailPage } from '@/features/persons/PersonDetailPage';
import { PersonCreatePage } from '@/features/persons/PersonCreatePage';
import { PersonEditPage } from '@/features/persons/PersonEditPage';
import { ReminderListPage } from '@/features/reminders/ReminderListPage';
import { ReminderDetailPage } from '@/features/reminders/ReminderDetailPage';
import { ReminderCreatePage } from '@/features/reminders/ReminderCreatePage';
import { ReminderEditPage } from '@/features/reminders/ReminderEditPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Navigate to="/persons" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/persons"
          element={
            <ProtectedRoute>
              <PersonListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/persons/new"
          element={
            <ProtectedRoute>
              <PersonCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/persons/:id"
          element={
            <ProtectedRoute>
              <PersonDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/persons/:id/edit"
          element={
            <ProtectedRoute>
              <PersonEditPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reminders"
          element={
            <ProtectedRoute>
              <ReminderListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reminders/new"
          element={
            <ProtectedRoute>
              <ReminderCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reminders/:id"
          element={
            <ProtectedRoute>
              <ReminderDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reminders/:id/edit"
          element={
            <ProtectedRoute>
              <ReminderEditPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

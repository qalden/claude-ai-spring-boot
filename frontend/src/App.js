import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
export const App = () => {
    return (_jsx(BrowserRouter, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsx(Route, { path: "/", element: _jsx(ProtectedRoute, { children: _jsx(Navigate, { to: "/persons", replace: true }) }) }), _jsx(Route, { path: "/dashboard", element: _jsx(ProtectedRoute, { children: _jsx(DashboardPage, {}) }) }), _jsx(Route, { path: "/persons", element: _jsx(ProtectedRoute, { children: _jsx(PersonListPage, {}) }) }), _jsx(Route, { path: "/persons/new", element: _jsx(ProtectedRoute, { children: _jsx(PersonCreatePage, {}) }) }), _jsx(Route, { path: "/persons/:id", element: _jsx(ProtectedRoute, { children: _jsx(PersonDetailPage, {}) }) }), _jsx(Route, { path: "/persons/:id/edit", element: _jsx(ProtectedRoute, { children: _jsx(PersonEditPage, {}) }) }), _jsx(Route, { path: "/reminders", element: _jsx(ProtectedRoute, { children: _jsx(ReminderListPage, {}) }) }), _jsx(Route, { path: "/reminders/new", element: _jsx(ProtectedRoute, { children: _jsx(ReminderCreatePage, {}) }) }), _jsx(Route, { path: "/reminders/:id", element: _jsx(ProtectedRoute, { children: _jsx(ReminderDetailPage, {}) }) }), _jsx(Route, { path: "/reminders/:id/edit", element: _jsx(ProtectedRoute, { children: _jsx(ReminderEditPage, {}) }) })] }) }));
};
//# sourceMappingURL=App.js.map
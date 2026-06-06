import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/useAuth';
export const MainLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { logout, getCurrentUser } = useAuth();
    const location = useLocation();
    const user = getCurrentUser();
    const userInitials = user?.sub?.substring(0, 2).toUpperCase() || 'U';
    const isActive = (path) => location.pathname.startsWith(path);
    const navItems = [
        { label: 'Contacts', href: '/persons' },
        { label: 'Reminders', href: '/reminders' },
        { label: 'Dashboard', href: '/dashboard' },
    ];
    return (_jsxs("div", { className: "flex h-screen bg-slate-50", children: [sidebarOpen && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden", onClick: () => setSidebarOpen(false) })), _jsx("aside", { id: "main-sidebar", className: `fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 z-50 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`, children: _jsxs("div", { className: "flex flex-col h-full", children: [_jsxs("div", { className: "flex items-center gap-3 px-6 py-4 border-b border-slate-200", children: [_jsx("div", { className: "w-8 h-8 rounded bg-primary-600 flex items-center justify-center text-white font-bold text-sm", children: "PA" }), _jsx("span", { className: "font-semibold text-slate-900", children: "Person API" })] }), _jsx("nav", { className: "flex-1 px-4 py-6 space-y-2", children: navItems.map((item) => (_jsx(Link, { to: item.href, onClick: () => setSidebarOpen(false), className: `block px-4 py-2 rounded-lg transition-colors ${isActive(item.href)
                                    ? 'bg-primary-50 text-primary-600 font-medium'
                                    : 'text-slate-700 hover:bg-slate-50'}`, children: item.label }, item.href))) }), _jsx("div", { className: "px-4 py-4 border-t border-slate-200", children: _jsx("button", { onClick: logout, className: "w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors", children: "Sign out" }) })] }) }), _jsxs("div", { className: "flex-1 flex flex-col overflow-hidden", children: [_jsx("header", { className: "bg-white border-b border-slate-200", children: _jsxs("div", { className: "flex items-center justify-between px-6 py-4", children: [_jsx("button", { onClick: () => setSidebarOpen(!sidebarOpen), "aria-label": "Toggle navigation", "aria-expanded": sidebarOpen, "aria-controls": "main-sidebar", className: "md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg", children: _jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 6h16M4 12h16M4 18h16" }) }) }), _jsx("div", { className: "flex items-center gap-4 ml-auto", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-medium text-sm", children: userInitials }), _jsxs("div", { className: "hidden sm:block text-sm", children: [_jsx("p", { className: "font-medium text-slate-900", children: user?.sub || 'User' }), _jsx("p", { className: "text-xs text-slate-500", children: user?.tenant || 'Tenant' })] })] }) })] }) }), _jsx("main", { className: "flex-1 overflow-auto", children: _jsx("div", { className: "min-h-full", children: children }) })] })] }));
};
//# sourceMappingURL=MainLayout.js.map
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
export const ComingSoon = ({ title, breadcrumbs }) => {
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: title, breadcrumbs: breadcrumbs }), _jsx("div", { className: "flex items-center justify-center min-h-[calc(100vh-200px)]", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83D\uDE80" }), _jsx("h2", { className: "text-2xl font-bold text-slate-900 mb-2", children: "Coming Soon" }), _jsx("p", { className: "text-slate-600 mb-6", children: "This feature is under development" }), _jsx("a", { href: "/dashboard", className: "px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors", children: "Back to Dashboard" })] }) })] }));
};
//# sourceMappingURL=ComingSoon.js.map
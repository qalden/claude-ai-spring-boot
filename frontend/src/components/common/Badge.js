import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '@/lib/cn';
const statusStyles = {
    PENDING: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
};
const priorityStyles = {
    LOW: 'bg-slate-100 text-slate-800',
    MEDIUM: 'bg-amber-100 text-amber-800',
    HIGH: 'bg-red-100 text-red-800',
};
export const StatusBadge = ({ status, className }) => {
    const statusLabel = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    return (_jsx("span", { className: cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', statusStyles[status], className), children: statusLabel }));
};
export const PriorityBadge = ({ priority, className }) => {
    const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
    return (_jsx("span", { className: cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', priorityStyles[priority], className), children: priorityLabel }));
};
//# sourceMappingURL=Badge.js.map
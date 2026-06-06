import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/common/Button';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSpinner } from '@/components/layout/LoadingSpinner';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { StatusBadge, PriorityBadge } from '@/components/common/Badge';
import { useReminders, usePersons, useDeleteReminder } from '@/api/hooks';
import { formatDateTime } from '@/lib/datetime';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
export const ReminderListPage = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(20);
    const [statusFilter, setStatusFilter] = useState('');
    const [personIdFilter, setPersonIdFilter] = useState(undefined);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState(null);
    const { data: remindersData, isLoading, error } = useReminders(page, size, personIdFilter, statusFilter || undefined);
    const { data: personsData } = usePersons(0, 100);
    const deleteMutation = useDeleteReminder();
    const handleDelete = () => {
        if (deleteTarget === null)
            return;
        deleteMutation.mutate(deleteTarget, {
            onSuccess: () => {
                setDeleteTarget(null);
                setDeleteError(null);
            },
            onError: (err) => {
                setDeleteError(err);
            },
        });
    };
    if (isLoading)
        return _jsx(LoadingSpinner, {});
    const totalPages = remindersData?.totalPages ?? 0;
    const reminders = remindersData?.content ?? [];
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: "Reminders", breadcrumbs: [{ label: 'Reminders' }], action: _jsx(Button, { variant: "primary", onClick: () => navigate('/reminders/new'), children: "New Reminder" }) }), _jsxs("div", { className: "p-6", children: [error && _jsx(ErrorMessage, { error: error }), _jsxs("div", { className: "mb-6 flex flex-col md:flex-row gap-4", children: [_jsxs("div", { className: "flex-1", children: [_jsx("label", { htmlFor: "status-filter", className: "block text-sm font-medium text-slate-700 mb-2", children: "Status" }), _jsxs("select", { id: "status-filter", value: statusFilter, onChange: (e) => {
                                            setStatusFilter(e.target.value);
                                            setPage(0);
                                        }, className: "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent", children: [_jsx("option", { value: "", children: "All statuses" }), _jsx("option", { value: "PENDING", children: "Pending" }), _jsx("option", { value: "COMPLETED", children: "Completed" }), _jsx("option", { value: "CANCELLED", children: "Cancelled" })] })] }), _jsxs("div", { className: "flex-1", children: [_jsx("label", { htmlFor: "person-filter", className: "block text-sm font-medium text-slate-700 mb-2", children: "Person" }), _jsxs("select", { id: "person-filter", value: personIdFilter ?? '', onChange: (e) => {
                                            setPersonIdFilter(e.target.value ? Number(e.target.value) : undefined);
                                            setPage(0);
                                        }, className: "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent", children: [_jsx("option", { value: "", children: "All contacts" }), personsData?.content?.map((person) => (_jsxs("option", { value: person.id, children: [person.firstName, " ", person.lastName] }, person.id)))] })] })] }), reminders.length === 0 ? (_jsx(EmptyState, { icon: "\uD83D\uDD14", title: "No reminders yet", description: "Create your first reminder to get started", action: {
                            label: 'New Reminder',
                            onClick: () => navigate('/reminders/new'),
                        } })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "md:hidden space-y-3", children: reminders.map((reminder) => (_jsxs("div", { className: "bg-white rounded-lg shadow p-4", children: [_jsxs("div", { className: "mb-3", children: [_jsx("p", { className: "font-medium text-slate-900", children: reminder.title }), _jsxs("p", { className: "text-sm text-slate-600", children: [reminder.person.firstName, " ", reminder.person.lastName] })] }), _jsxs("div", { className: "flex gap-2 mb-3", children: [_jsx(StatusBadge, { status: reminder.status }), _jsx(PriorityBadge, { priority: reminder.priority })] }), _jsxs("p", { className: "text-xs text-slate-500 mb-3", children: ["Remind at: ", formatDateTime(reminder.remindAt)] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", size: "sm", className: "flex-1", onClick: () => navigate(`/reminders/${reminder.id}`), children: "View" }), _jsx(Button, { variant: "outline", size: "sm", className: "flex-1", onClick: () => navigate(`/reminders/${reminder.id}/edit`), children: "Edit" }), _jsx(Button, { variant: "danger", size: "sm", className: "flex-1", onClick: () => setDeleteTarget(reminder.id), children: "Delete" })] })] }, reminder.id))) }), _jsxs("div", { className: "hidden md:block bg-white rounded-lg shadow overflow-hidden", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", children: [_jsx("thead", { className: "bg-slate-50 border-b border-slate-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Title" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Contact" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Status" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Priority" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Remind At" }), _jsx("th", { className: "px-6 py-3 text-right text-sm font-medium text-slate-700", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-200", children: reminders.map((reminder) => (_jsxs("tr", { className: "hover:bg-slate-50 transition-colors", children: [_jsx("td", { className: "px-6 py-4 text-sm font-medium text-slate-900", children: reminder.title }), _jsxs("td", { className: "px-6 py-4 text-sm text-slate-600", children: [reminder.person.firstName, " ", reminder.person.lastName] }), _jsx("td", { className: "px-6 py-4 text-sm", children: _jsx(StatusBadge, { status: reminder.status }) }), _jsx("td", { className: "px-6 py-4 text-sm", children: _jsx(PriorityBadge, { priority: reminder.priority }) }), _jsx("td", { className: "px-6 py-4 text-sm text-slate-600", children: formatDateTime(reminder.remindAt) }), _jsxs("td", { className: "px-6 py-4 text-right space-x-2", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => navigate(`/reminders/${reminder.id}`), children: "View" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => navigate(`/reminders/${reminder.id}/edit`), children: "Edit" }), _jsx(Button, { variant: "danger", size: "sm", onClick: () => setDeleteTarget(reminder.id), children: "Delete" })] })] }, reminder.id))) })] }) }), _jsx(Pagination, { page: page, totalPages: totalPages, size: size, onPageChange: setPage, onSizeChange: (newSize) => {
                                            setSize(newSize);
                                            setPage(0);
                                        } })] })] })), _jsx(ConfirmDialog, { isOpen: deleteTarget !== null, title: "Delete Reminder", description: "Are you sure you want to delete this reminder? This action cannot be undone.", isDanger: true, isLoading: deleteMutation.isPending, onConfirm: handleDelete, onCancel: () => {
                            setDeleteTarget(null);
                            setDeleteError(null);
                        }, confirmLabel: "Delete" }), deleteError && (_jsx("div", { className: "mt-4", children: _jsx(ErrorMessage, { error: deleteError, onDismiss: () => setDeleteError(null) }) }))] })] }));
};
//# sourceMappingURL=ReminderListPage.js.map
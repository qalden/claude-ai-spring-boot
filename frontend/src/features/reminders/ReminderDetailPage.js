import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/layout/LoadingSpinner';
import { StatusBadge, PriorityBadge } from '@/components/common/Badge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useReminder, useDeleteReminder, useUpdateReminder } from '@/api/hooks';
import { formatDateTime } from '@/lib/datetime';
export const ReminderDetailPage = () => {
    const { id: idParam } = useParams();
    const navigate = useNavigate();
    const id = parseInt(idParam, 10);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState(null);
    const [updateError, setUpdateError] = useState(null);
    const { data: reminder, isLoading, error } = useReminder(id);
    const deleteMutation = useDeleteReminder();
    const updateMutation = useUpdateReminder(id);
    const handleDelete = () => {
        deleteMutation.mutate(id, {
            onSuccess: () => {
                navigate('/reminders');
            },
            onError: (err) => {
                setDeleteError(err);
            },
        });
    };
    const handleComplete = () => {
        if (!reminder)
            return;
        updateMutation.mutate({
            title: reminder.title,
            description: reminder.description,
            remindAt: reminder.remindAt,
            priority: reminder.priority,
            status: 'COMPLETED',
        }, {
            onError: (err) => {
                setUpdateError(err);
            },
        });
    };
    const handleCancel = () => {
        if (!reminder)
            return;
        updateMutation.mutate({
            title: reminder.title,
            description: reminder.description,
            remindAt: reminder.remindAt,
            priority: reminder.priority,
            status: 'CANCELLED',
        }, {
            onError: (err) => {
                setUpdateError(err);
            },
        });
    };
    if (isLoading)
        return _jsx(LoadingSpinner, {});
    if (!reminder)
        return null;
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: reminder.title, breadcrumbs: [
                    { label: 'Reminders', href: '/reminders' },
                    { label: reminder.title },
                ], action: _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", onClick: () => navigate(`/reminders/${id}/edit`), children: "Edit" }), _jsx(Button, { variant: "danger", onClick: () => setDeleteTarget(id), children: "Delete" })] }) }), _jsxs("div", { className: "p-6 max-w-3xl mx-auto", children: [error && _jsx(ErrorMessage, { error: error }), deleteError && (_jsx(ErrorMessage, { error: deleteError, onDismiss: () => setDeleteError(null) })), updateError && (_jsx(ErrorMessage, { error: updateError, onDismiss: () => setUpdateError(null) })), _jsxs("div", { className: "bg-white rounded-lg shadow p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-lg font-semibold text-slate-900 mb-4", children: "Details" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Status" }), _jsx("div", { className: "mt-2", children: _jsx(StatusBadge, { status: reminder.status }) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Priority" }), _jsx("div", { className: "mt-2", children: _jsx(PriorityBadge, { priority: reminder.priority }) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Contact" }), _jsx("p", { className: "mt-2 text-slate-900", children: _jsxs("button", { onClick: () => navigate(`/persons/${reminder.person.id}`), className: "text-primary-600 hover:text-primary-700 font-medium", children: [reminder.person.firstName, " ", reminder.person.lastName] }) })] })] })] }), reminder.description && (_jsxs("div", { children: [_jsx("h3", { className: "text-sm font-medium text-slate-600 mb-2", children: "Description" }), _jsx("p", { className: "text-slate-900 whitespace-pre-wrap", children: reminder.description })] })), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Remind At" }), _jsx("p", { className: "mt-2 text-slate-900", children: formatDateTime(reminder.remindAt) })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Created" }), _jsx("p", { className: "mt-2 text-slate-900", children: formatDateTime(reminder.createdAt) })] })] }), reminder.status === 'PENDING' && (_jsxs("div", { className: "pt-4 border-t border-slate-200 flex gap-3", children: [_jsx(Button, { variant: "primary", onClick: handleComplete, isLoading: updateMutation.isPending, children: "Mark Complete" }), _jsx(Button, { variant: "danger", onClick: handleCancel, isLoading: updateMutation.isPending, children: "Cancel Reminder" })] }))] })] }), _jsx(ConfirmDialog, { isOpen: deleteTarget !== null, title: "Delete Reminder", description: "Are you sure you want to delete this reminder? This action cannot be undone.", isDanger: true, isLoading: deleteMutation.isPending, onConfirm: handleDelete, onCancel: () => setDeleteTarget(null), confirmLabel: "Delete" })] }));
};
//# sourceMappingURL=ReminderDetailPage.js.map
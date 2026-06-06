import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/layout/LoadingSpinner';
import { StatusBadge } from '@/components/common/Badge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { usePerson, useReminders, useDeletePerson, useUpdateReminder } from '@/api/hooks';
import { formatDate, formatDateTime } from '@/lib/datetime';
export const PersonDetailPage = () => {
    const { id: idParam } = useParams();
    const navigate = useNavigate();
    const id = parseInt(idParam, 10);
    const [tab, setTab] = useState('overview');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState(null);
    const { data: person, isLoading, error } = usePerson(id);
    const { data: remindersData } = useReminders(0, 20, undefined, '');
    const deleteMutation = useDeletePerson();
    const personReminders = remindersData?.content?.filter((r) => r.person.id === id) ?? [];
    const handleDelete = () => {
        deleteMutation.mutate(id, {
            onSuccess: () => {
                navigate('/persons');
            },
            onError: (err) => {
                setDeleteError(err);
            },
        });
    };
    const handleCompleteReminder = (reminderId, currentReminder) => {
        const updateMutation = useUpdateReminder(reminderId);
        updateMutation.mutate({
            ...currentReminder,
            status: 'COMPLETED',
        });
    };
    const handleCancelReminder = (reminderId, currentReminder) => {
        const updateMutation = useUpdateReminder(reminderId);
        updateMutation.mutate({
            ...currentReminder,
            status: 'CANCELLED',
        });
    };
    if (isLoading)
        return _jsx(LoadingSpinner, {});
    if (!person)
        return null;
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: `${person.firstName} ${person.lastName}`, breadcrumbs: [
                    { label: 'Contacts', href: '/persons' },
                    { label: `${person.firstName} ${person.lastName}` },
                ], action: _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", onClick: () => navigate(`/persons/${id}/edit`), children: "Edit" }), _jsx(Button, { variant: "danger", onClick: () => setDeleteTarget(id), children: "Delete" })] }) }), _jsxs("div", { className: "p-6", children: [error && _jsx(ErrorMessage, { error: error }), deleteError && (_jsx(ErrorMessage, { error: deleteError, onDismiss: () => setDeleteError(null) })), _jsxs("div", { className: "flex gap-4 mb-6 border-b border-slate-200", children: [_jsx("button", { onClick: () => setTab('overview'), className: `px-4 py-2 font-medium border-b-2 transition ${tab === 'overview'
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-slate-600 hover:text-slate-900'}`, children: "Overview" }), _jsxs("button", { onClick: () => setTab('reminders'), className: `px-4 py-2 font-medium border-b-2 transition ${tab === 'reminders'
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-slate-600 hover:text-slate-900'}`, children: ["Reminders (", personReminders.length, ")"] })] }), tab === 'overview' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-900 mb-4", children: "Contact Information" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Email" }), _jsx("p", { className: "mt-1 text-slate-900", children: person.email })] }), person.phone && (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Phone" }), _jsx("p", { className: "mt-1 text-slate-900", children: person.phone })] })), person.birthDate && (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Birth Date" }), _jsx("p", { className: "mt-1 text-slate-900", children: formatDate(person.birthDate) })] })), person.gender && (_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-slate-600", children: "Gender" }), _jsx("p", { className: "mt-1 text-slate-900", children: person.gender.charAt(0).toUpperCase() + person.gender.slice(1).toLowerCase() })] }))] })] }), (person.street || person.city || person.country || person.zipCode) && (_jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-900 mb-4", children: "Address" }), _jsxs("div", { className: "space-y-2 text-slate-900", children: [person.street && _jsx("p", { children: person.street }), _jsxs("p", { children: [[person.city, person.zipCode].filter(Boolean).join(', '), person.country && ` ${person.country}`] })] })] })), _jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-900 mb-4", children: "Metadata" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 text-sm", children: [_jsxs("div", { children: [_jsx("label", { className: "font-medium text-slate-600", children: "Created" }), _jsx("p", { className: "mt-1 text-slate-900", children: formatDateTime(person.createdAt) })] }), _jsxs("div", { children: [_jsx("label", { className: "font-medium text-slate-600", children: "Updated" }), _jsx("p", { className: "mt-1 text-slate-900", children: formatDateTime(person.updatedAt) })] })] })] })] })), tab === 'reminders' && (_jsx("div", { children: personReminders.length === 0 ? (_jsx("div", { className: "bg-slate-50 rounded-lg p-8 text-center", children: _jsx("p", { className: "text-slate-600", children: "No reminders for this contact" }) })) : (_jsx("div", { className: "space-y-3", children: personReminders.map((reminder) => (_jsxs("div", { className: "bg-white rounded-lg shadow p-4 flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-medium text-slate-900", children: reminder.title }), _jsx("p", { className: "text-sm text-slate-600 mt-1", children: reminder.description }), _jsx("div", { className: "flex gap-2 mt-3", children: _jsx(StatusBadge, { status: reminder.status }) })] }), _jsx("div", { className: "flex gap-2", children: reminder.status === 'PENDING' && (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => handleCompleteReminder(reminder.id, reminder), children: "Complete" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => handleCancelReminder(reminder.id, reminder), children: "Cancel" })] })) })] }, reminder.id))) })) }))] }), _jsx(ConfirmDialog, { isOpen: deleteTarget !== null, title: "Delete Contact", description: "Are you sure you want to delete this contact? This action cannot be undone.", isDanger: true, isLoading: deleteMutation.isPending, onConfirm: handleDelete, onCancel: () => setDeleteTarget(null), confirmLabel: "Delete" })] }));
};
//# sourceMappingURL=PersonDetailPage.js.map
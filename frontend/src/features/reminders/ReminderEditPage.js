import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { ReminderForm } from '@/components/forms/ReminderForm';
import { LoadingSpinner } from '@/components/layout/LoadingSpinner';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useReminder, useUpdateReminder } from '@/api/hooks';
export const ReminderEditPage = () => {
    const { id: idParam } = useParams();
    const navigate = useNavigate();
    const id = parseInt(idParam, 10);
    const [error, setError] = useState(null);
    const { data: reminder, isLoading } = useReminder(id);
    const updateMutation = useUpdateReminder(id);
    const handleSubmit = (data) => {
        const payload = {
            title: data.title,
            description: data.description || undefined,
            remindAt: data.remindAt,
            priority: data.priority || undefined,
            status: data.status || undefined,
        };
        updateMutation.mutate(payload, {
            onSuccess: () => {
                navigate(`/reminders/${id}`);
            },
            onError: (err) => {
                setError(err);
            },
        });
    };
    if (isLoading)
        return _jsx(LoadingSpinner, {});
    if (!reminder)
        return null;
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: "Edit Reminder", breadcrumbs: [
                    { label: 'Reminders', href: '/reminders' },
                    { label: reminder.title, href: `/reminders/${id}` },
                    { label: 'Edit' },
                ] }), _jsxs("div", { className: "p-6 max-w-2xl mx-auto", children: [error && _jsx(ErrorMessage, { error: error, onDismiss: () => setError(null) }), _jsx("div", { className: "bg-white rounded-lg shadow p-6", children: _jsx(ReminderForm, { initialData: reminder, onSubmit: handleSubmit, isLoading: updateMutation.isPending, isEditing: true }) })] })] }));
};
//# sourceMappingURL=ReminderEditPage.js.map
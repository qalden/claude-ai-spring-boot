import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { ReminderForm } from '@/components/forms/ReminderForm';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useCreateReminder } from '@/api/hooks';
export const ReminderCreatePage = () => {
    const navigate = useNavigate();
    const [error, setError] = useState(null);
    const createMutation = useCreateReminder();
    const handleSubmit = (data) => {
        const payload = {
            title: data.title,
            description: data.description || undefined,
            remindAt: data.remindAt,
            priority: data.priority || undefined,
            personId: data.personId,
        };
        createMutation.mutate(payload, {
            onSuccess: (newReminder) => {
                navigate(`/reminders/${newReminder.id}`);
            },
            onError: (err) => {
                setError(err);
            },
        });
    };
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: "Create Reminder", breadcrumbs: [
                    { label: 'Reminders', href: '/reminders' },
                    { label: 'New' },
                ] }), _jsxs("div", { className: "p-6 max-w-2xl mx-auto", children: [error && _jsx(ErrorMessage, { error: error, onDismiss: () => setError(null) }), _jsx("div", { className: "bg-white rounded-lg shadow p-6", children: _jsx(ReminderForm, { onSubmit: handleSubmit, isLoading: createMutation.isPending }) })] })] }));
};
//# sourceMappingURL=ReminderCreatePage.js.map
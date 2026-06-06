import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { PersonForm } from '@/components/forms/PersonForm';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useCreatePerson } from '@/api/hooks';
export const PersonCreatePage = () => {
    const navigate = useNavigate();
    const [error, setError] = useState(null);
    const createMutation = useCreatePerson();
    const handleSubmit = (data) => {
        const payload = {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone || undefined,
            birthDate: data.birthDate || undefined,
            gender: data.gender || undefined,
            street: data.street || undefined,
            city: data.city || undefined,
            country: data.country || undefined,
            zipCode: data.zipCode || undefined,
        };
        createMutation.mutate(payload, {
            onSuccess: (newPerson) => {
                navigate(`/persons/${newPerson.id}`);
            },
            onError: (err) => {
                setError(err);
            },
        });
    };
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: "Create Contact", breadcrumbs: [
                    { label: 'Contacts', href: '/persons' },
                    { label: 'New' },
                ] }), _jsxs("div", { className: "p-6 max-w-2xl mx-auto", children: [error && _jsx(ErrorMessage, { error: error, onDismiss: () => setError(null) }), _jsx("div", { className: "bg-white rounded-lg shadow p-6", children: _jsx(PersonForm, { onSubmit: handleSubmit, isLoading: createMutation.isPending }) })] })] }));
};
//# sourceMappingURL=PersonCreatePage.js.map
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { PersonForm } from '@/components/forms/PersonForm';
import { LoadingSpinner } from '@/components/layout/LoadingSpinner';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { usePerson, useUpdatePerson } from '@/api/hooks';
export const PersonEditPage = () => {
    const { id: idParam } = useParams();
    const navigate = useNavigate();
    const id = parseInt(idParam, 10);
    const [error, setError] = useState(null);
    const { data: person, isLoading } = usePerson(id);
    const updateMutation = useUpdatePerson(id);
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
        updateMutation.mutate(payload, {
            onSuccess: () => {
                navigate(`/persons/${id}`);
            },
            onError: (err) => {
                setError(err);
            },
        });
    };
    if (isLoading)
        return _jsx(LoadingSpinner, {});
    if (!person)
        return null;
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: "Edit Contact", breadcrumbs: [
                    { label: 'Contacts', href: '/persons' },
                    { label: `${person.firstName} ${person.lastName}`, href: `/persons/${id}` },
                    { label: 'Edit' },
                ] }), _jsxs("div", { className: "p-6 max-w-2xl mx-auto", children: [error && _jsx(ErrorMessage, { error: error, onDismiss: () => setError(null) }), _jsx("div", { className: "bg-white rounded-lg shadow p-6", children: _jsx(PersonForm, { initialData: person, onSubmit: handleSubmit, isLoading: updateMutation.isPending }) })] })] }));
};
//# sourceMappingURL=PersonEditPage.js.map
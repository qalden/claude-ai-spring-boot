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
import { usePersons, useDeletePerson } from '@/api/hooks';
import { formatDate } from '@/lib/datetime';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
export const PersonListPage = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(20);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState(null);
    const { data: personsData, isLoading, error } = usePersons(page, size);
    const deleteMutation = useDeletePerson();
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
    const totalPages = personsData?.totalPages ?? 0;
    const persons = personsData?.content ?? [];
    return (_jsxs(MainLayout, { children: [_jsx(PageHeader, { title: "Contacts", breadcrumbs: [{ label: 'Contacts' }], action: _jsx(Button, { variant: "primary", onClick: () => navigate('/persons/new'), children: "New Contact" }) }), _jsxs("div", { className: "p-6", children: [error && _jsx(ErrorMessage, { error: error }), persons.length === 0 ? (_jsx(EmptyState, { icon: "\uD83D\uDC64", title: "No contacts yet", description: "Add your first contact to get started", action: {
                            label: 'New Contact',
                            onClick: () => navigate('/persons/new'),
                        } })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "md:hidden space-y-3", children: persons.map((person) => (_jsxs("div", { className: "bg-white rounded-lg shadow p-4", children: [_jsxs("div", { className: "mb-3", children: [_jsxs("p", { className: "font-medium text-slate-900", children: [person.firstName, " ", person.lastName] }), _jsx("p", { className: "text-sm text-slate-600", children: person.email }), person.phone && (_jsx("p", { className: "text-sm text-slate-500", children: person.phone }))] }), _jsxs("p", { className: "text-xs text-slate-500 mb-3", children: ["Created: ", formatDate(person.createdAt)] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", size: "sm", className: "flex-1", onClick: () => navigate(`/persons/${person.id}`), children: "View" }), _jsx(Button, { variant: "outline", size: "sm", className: "flex-1", onClick: () => navigate(`/persons/${person.id}/edit`), children: "Edit" }), _jsx(Button, { variant: "danger", size: "sm", className: "flex-1", onClick: () => setDeleteTarget(person.id), children: "Delete" })] })] }, person.id))) }), _jsxs("div", { className: "hidden md:block bg-white rounded-lg shadow overflow-hidden", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", children: [_jsx("thead", { className: "bg-slate-50 border-b border-slate-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Name" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Email" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Phone" }), _jsx("th", { className: "px-6 py-3 text-left text-sm font-medium text-slate-700", children: "Created" }), _jsx("th", { className: "px-6 py-3 text-right text-sm font-medium text-slate-700", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-200", children: persons.map((person) => (_jsxs("tr", { className: "hover:bg-slate-50 transition-colors", children: [_jsxs("td", { className: "px-6 py-4 text-sm font-medium text-slate-900", children: [person.firstName, " ", person.lastName] }), _jsx("td", { className: "px-6 py-4 text-sm text-slate-600", children: person.email }), _jsx("td", { className: "px-6 py-4 text-sm text-slate-600", children: person.phone || '-' }), _jsx("td", { className: "px-6 py-4 text-sm text-slate-600", children: formatDate(person.createdAt) }), _jsxs("td", { className: "px-6 py-4 text-right space-x-2", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => navigate(`/persons/${person.id}`), children: "View" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => navigate(`/persons/${person.id}/edit`), children: "Edit" }), _jsx(Button, { variant: "danger", size: "sm", onClick: () => setDeleteTarget(person.id), children: "Delete" })] })] }, person.id))) })] }) }), _jsx(Pagination, { page: page, totalPages: totalPages, size: size, onPageChange: setPage, onSizeChange: (newSize) => {
                                            setSize(newSize);
                                            setPage(0);
                                        } })] })] })), _jsx(ConfirmDialog, { isOpen: deleteTarget !== null, title: "Delete Contact", description: `Are you sure you want to delete this contact? This action cannot be undone.${deleteError ? ' You may need to delete associated reminders first.' : ''}`, isDanger: true, isLoading: deleteMutation.isPending, onConfirm: handleDelete, onCancel: () => {
                            setDeleteTarget(null);
                            setDeleteError(null);
                        }, confirmLabel: "Delete" }), deleteError && (_jsx("div", { className: "mt-4", children: _jsx(ErrorMessage, { error: deleteError, onDismiss: () => setDeleteError(null) }) }))] })] }));
};
//# sourceMappingURL=PersonListPage.js.map
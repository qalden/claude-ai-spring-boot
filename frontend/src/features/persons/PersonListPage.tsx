import React, { useState } from 'react';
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

export const PersonListPage: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<any>(null);

  const { data: personsData, isLoading, error } = usePersons(page, size);
  const deleteMutation = useDeletePerson();

  const handleDelete = () => {
    if (deleteTarget === null) return;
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

  if (isLoading) return <LoadingSpinner />;

  const totalPages = personsData?.totalPages ?? 0;
  const persons = personsData?.content ?? [];

  return (
    <MainLayout>
      <PageHeader
        title="Contacts"
        breadcrumbs={[{ label: 'Contacts' }]}
        action={
          <Button variant="primary" onClick={() => navigate('/persons/new')}>
            New Contact
          </Button>
        }
      />

      <div className="p-6">
        {error && <ErrorMessage error={error as any} />}

        {persons.length === 0 ? (
          <EmptyState
            icon="👤"
            title="No contacts yet"
            description="Add your first contact to get started"
            action={{
              label: 'New Contact',
              onClick: () => navigate('/persons/new'),
            }}
          />
        ) : (
          <>
            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {persons.map((person) => (
                <div key={person.id} className="bg-white rounded-lg shadow p-4">
                  <div className="mb-3">
                    <p className="font-medium text-slate-900">
                      {person.firstName} {person.lastName}
                    </p>
                    <p className="text-sm text-slate-600">{person.email}</p>
                    {person.phone && (
                      <p className="text-sm text-slate-500">{person.phone}</p>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mb-3">
                    Created: {formatDate(person.createdAt)}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => navigate(`/persons/${person.id}`)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => navigate(`/persons/${person.id}/edit`)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      className="flex-1"
                      onClick={() => setDeleteTarget(person.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Name</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Email</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Phone</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Created</th>
                      <th className="px-6 py-3 text-right text-sm font-medium text-slate-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {persons.map((person) => (
                      <tr key={person.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">
                          {person.firstName} {person.lastName}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{person.email}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{person.phone || '-'}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDate(person.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/persons/${person.id}`)}
                          >
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/persons/${person.id}/edit`)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteTarget(person.id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                size={size}
                onPageChange={setPage}
                onSizeChange={(newSize) => {
                  setSize(newSize);
                  setPage(0);
                }}
              />
            </div>
          </>
        )}

        <ConfirmDialog
          isOpen={deleteTarget !== null}
          title="Delete Contact"
          description={`Are you sure you want to delete this contact? This action cannot be undone.${
            deleteError ? ' You may need to delete associated reminders first.' : ''
          }`}
          isDanger
          isLoading={deleteMutation.isPending}
          onConfirm={handleDelete}
          onCancel={() => {
            setDeleteTarget(null);
            setDeleteError(null);
          }}
          confirmLabel="Delete"
        />

        {deleteError && (
          <div className="mt-4">
            <ErrorMessage
              error={deleteError as any}
              onDismiss={() => setDeleteError(null)}
            />
          </div>
        )}
      </div>
    </MainLayout>
  );
};

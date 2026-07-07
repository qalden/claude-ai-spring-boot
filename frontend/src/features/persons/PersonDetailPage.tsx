import React, { useState } from 'react';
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

export const PersonDetailPage: React.FC = () => {
  const { id: idParam } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const id = parseInt(idParam!, 10);
  const [tab, setTab] = useState<'overview' | 'reminders'>('overview');
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<any>(null);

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

  const handleCompleteReminder = (reminderId: number, currentReminder: any) => {
    const updateMutation = useUpdateReminder(reminderId);
    updateMutation.mutate({
      ...currentReminder,
      status: 'COMPLETED',
    });
  };

  const handleCancelReminder = (reminderId: number, currentReminder: any) => {
    const updateMutation = useUpdateReminder(reminderId);
    updateMutation.mutate({
      ...currentReminder,
      status: 'CANCELLED',
    });
  };

  if (isLoading) return <LoadingSpinner />;
  if (!person) return null;

  return (
    <MainLayout>
      <PageHeader
        title={`${person.firstName} ${person.lastName}`}
        breadcrumbs={[
          { label: 'Contacts', href: '/persons' },
          { label: `${person.firstName} ${person.lastName}` },
        ]}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(`/persons/${id}/edit`)}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => setDeleteTarget(id)}>
              Delete
            </Button>
          </div>
        }
      />

      <div className="p-6">
        {error && <ErrorMessage error={error as any} />}
        {deleteError && (
          <ErrorMessage error={deleteError as any} onDismiss={() => setDeleteError(null)} />
        )}

        <div className="flex gap-4 mb-6 border-b border-slate-200">
          <button
            onClick={() => setTab('overview')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'overview'
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setTab('reminders')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'reminders'
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Reminders ({personReminders.length})
          </button>
        </div>

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Contact Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-slate-600">Email</label>
                  <p className="mt-1 text-slate-900">{person.email}</p>
                </div>
                {person.phone && (
                  <div>
                    <label className="text-sm font-medium text-slate-600">Phone</label>
                    <p className="mt-1 text-slate-900">{person.phone}</p>
                  </div>
                )}
                {person.birthDate && (
                  <div>
                    <label className="text-sm font-medium text-slate-600">Birth Date</label>
                    <p className="mt-1 text-slate-900">{formatDate(person.birthDate)}</p>
                  </div>
                )}
                {person.gender && (
                  <div>
                    <label className="text-sm font-medium text-slate-600">Gender</label>
                    <p className="mt-1 text-slate-900">
                      {person.gender.charAt(0).toUpperCase() + person.gender.slice(1).toLowerCase()}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {(person.street || person.city || person.country || person.zipCode) && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Address</h2>
                <div className="space-y-2 text-slate-900">
                  {person.street && <p>{person.street}</p>}
                  <p>
                    {[person.city, person.zipCode].filter(Boolean).join(', ')}
                    {person.country && ` ${person.country}`}
                  </p>
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Metadata</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <label className="font-medium text-slate-600">Created</label>
                  <p className="mt-1 text-slate-900">{formatDateTime(person.createdAt)}</p>
                </div>
                <div>
                  <label className="font-medium text-slate-600">Updated</label>
                  <p className="mt-1 text-slate-900">{formatDateTime(person.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'reminders' && (
          <div>
            {personReminders.length === 0 ? (
              <div className="bg-slate-50 rounded-lg p-8 text-center">
                <p className="text-slate-600">No reminders for this contact</p>
              </div>
            ) : (
              <div className="space-y-3">
                {personReminders.map((reminder) => (
                  <div key={reminder.id} className="bg-white rounded-lg shadow p-4 flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-slate-900">{reminder.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{reminder.description}</p>
                      <div className="flex gap-2 mt-3">
                        <StatusBadge status={reminder.status} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {reminder.status === 'PENDING' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCompleteReminder(reminder.id, reminder)}
                          >
                            Complete
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelReminder(reminder.id, reminder)}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Delete Contact"
        description="Are you sure you want to delete this contact? This action cannot be undone."
        isDanger
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Delete"
      />
    </MainLayout>
  );
};

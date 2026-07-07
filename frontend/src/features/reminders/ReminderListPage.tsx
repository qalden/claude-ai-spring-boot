import React, { useState } from 'react';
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

export const ReminderListPage: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState('');
  const [personIdFilter, setPersonIdFilter] = useState<number | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<any>(null);

  const { data: remindersData, isLoading, error } = useReminders(
    page,
    size,
    personIdFilter,
    statusFilter || undefined
  );
  const { data: personsData } = usePersons(0, 100);
  const deleteMutation = useDeleteReminder();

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

  const totalPages = remindersData?.totalPages ?? 0;
  const reminders = remindersData?.content ?? [];

  return (
    <MainLayout>
      <PageHeader
        title="Reminders"
        breadcrumbs={[{ label: 'Reminders' }]}
        action={
          <Button variant="primary" onClick={() => navigate('/reminders/new')}>
            New Reminder
          </Button>
        }
      />

      <div className="p-6">
        {error && <ErrorMessage error={error as any} />}

        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="status-filter" className="block text-sm font-medium text-slate-700 mb-2">
              Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent"
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="flex-1">
            <label htmlFor="person-filter" className="block text-sm font-medium text-slate-700 mb-2">
              Person
            </label>
            <select
              id="person-filter"
              value={personIdFilter ?? ''}
              onChange={(e) => {
                setPersonIdFilter(e.target.value ? Number(e.target.value) : undefined);
                setPage(0);
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent"
            >
              <option value="">All contacts</option>
              {personsData?.content?.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.firstName} {person.lastName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {reminders.length === 0 ? (
          <EmptyState
            icon="🔔"
            title="No reminders yet"
            description="Create your first reminder to get started"
            action={{
              label: 'New Reminder',
              onClick: () => navigate('/reminders/new'),
            }}
          />
        ) : (
          <>
            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {reminders.map((reminder) => (
                <div key={reminder.id} className="bg-white rounded-lg shadow p-4">
                  <div className="mb-3">
                    <p className="font-medium text-slate-900">{reminder.title}</p>
                    <p className="text-sm text-slate-600">
                      {reminder.person.firstName} {reminder.person.lastName}
                    </p>
                  </div>
                  <div className="flex gap-2 mb-3">
                    <StatusBadge status={reminder.status} />
                    <PriorityBadge priority={reminder.priority} />
                  </div>
                  <p className="text-xs text-slate-500 mb-3">
                    Remind at: {formatDateTime(reminder.remindAt)}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => navigate(`/reminders/${reminder.id}`)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => navigate(`/reminders/${reminder.id}/edit`)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      className="flex-1"
                      onClick={() => setDeleteTarget(reminder.id)}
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
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Title</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Contact</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Status</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Priority</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Remind At</th>
                      <th className="px-6 py-3 text-right text-sm font-medium text-slate-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {reminders.map((reminder) => (
                      <tr key={reminder.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{reminder.title}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {reminder.person.firstName} {reminder.person.lastName}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <StatusBadge status={reminder.status} />
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <PriorityBadge priority={reminder.priority} />
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDateTime(reminder.remindAt)}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/reminders/${reminder.id}`)}
                          >
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/reminders/${reminder.id}/edit`)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteTarget(reminder.id)}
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
          title="Delete Reminder"
          description="Are you sure you want to delete this reminder? This action cannot be undone."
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

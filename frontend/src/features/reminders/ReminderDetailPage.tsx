import React, { useState } from 'react';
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

export const ReminderDetailPage: React.FC = () => {
  const { id: idParam } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const id = parseInt(idParam!, 10);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<any>(null);
  const [updateError, setUpdateError] = useState<any>(null);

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
    if (!reminder) return;
    updateMutation.mutate(
      {
        title: reminder.title,
        description: reminder.description,
        remindAt: reminder.remindAt,
        priority: reminder.priority,
        status: 'COMPLETED',
      },
      {
        onError: (err) => {
          setUpdateError(err);
        },
      }
    );
  };

  const handleCancel = () => {
    if (!reminder) return;
    updateMutation.mutate(
      {
        title: reminder.title,
        description: reminder.description,
        remindAt: reminder.remindAt,
        priority: reminder.priority,
        status: 'CANCELLED',
      },
      {
        onError: (err) => {
          setUpdateError(err);
        },
      }
    );
  };

  if (isLoading) return <LoadingSpinner />;
  if (!reminder) return null;

  return (
    <MainLayout>
      <PageHeader
        title={reminder.title}
        breadcrumbs={[
          { label: 'Reminders', href: '/reminders' },
          { label: reminder.title },
        ]}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(`/reminders/${id}/edit`)}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => setDeleteTarget(id)}>
              Delete
            </Button>
          </div>
        }
      />

      <div className="p-6 max-w-3xl mx-auto">
        {error && <ErrorMessage error={error as any} />}
        {deleteError && (
          <ErrorMessage error={deleteError as any} onDismiss={() => setDeleteError(null)} />
        )}
        {updateError && (
          <ErrorMessage error={updateError as any} onDismiss={() => setUpdateError(null)} />
        )}

        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm font-medium text-slate-600">Status</label>
                <div className="mt-2">
                  <StatusBadge status={reminder.status} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Priority</label>
                <div className="mt-2">
                  <PriorityBadge priority={reminder.priority} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Contact</label>
                <p className="mt-2 text-slate-900">
                  <button
                    onClick={() => navigate(`/persons/${reminder.person.id}`)}
                    className="text-brand-primary hover:text-brand-primary-hover font-medium"
                  >
                    {reminder.person.firstName} {reminder.person.lastName}
                  </button>
                </p>
              </div>
            </div>
          </div>

          {reminder.description && (
            <div>
              <h3 className="text-sm font-medium text-slate-600 mb-2">Description</h3>
              <p className="text-slate-900 whitespace-pre-wrap">{reminder.description}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-slate-600">Remind At</label>
              <p className="mt-2 text-slate-900">{formatDateTime(reminder.remindAt)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Created</label>
              <p className="mt-2 text-slate-900">{formatDateTime(reminder.createdAt)}</p>
            </div>
          </div>

          {reminder.status === 'PENDING' && (
            <div className="pt-4 border-t border-slate-200 flex gap-3">
              <Button
                variant="primary"
                onClick={handleComplete}
                isLoading={updateMutation.isPending}
              >
                Mark Complete
              </Button>
              <Button
                variant="danger"
                onClick={handleCancel}
                isLoading={updateMutation.isPending}
              >
                Cancel Reminder
              </Button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Delete Reminder"
        description="Are you sure you want to delete this reminder? This action cannot be undone."
        isDanger
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Delete"
      />
    </MainLayout>
  );
};

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { ReminderForm } from '@/components/forms/ReminderForm';
import { LoadingSpinner } from '@/components/layout/LoadingSpinner';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useReminder, useUpdateReminder } from '@/api/hooks';
import { ReminderFormValues } from '@/lib/validation';
import type { ReminderUpdateRequest } from '@/api/types';

export const ReminderEditPage: React.FC = () => {
  const { id: idParam } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const id = parseInt(idParam!, 10);
  const [error, setError] = useState<any>(null);

  const { data: reminder, isLoading } = useReminder(id);
  const updateMutation = useUpdateReminder(id);

  const handleSubmit = (data: ReminderFormValues) => {
    const payload: ReminderUpdateRequest = {
      title: data.title,
      description: data.description || undefined,
      remindAt: data.remindAt,
      priority: (data.priority as 'LOW' | 'MEDIUM' | 'HIGH' | undefined) || undefined,
      status: (data.status as 'PENDING' | 'COMPLETED' | 'CANCELLED' | undefined) || undefined,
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

  if (isLoading) return <LoadingSpinner />;
  if (!reminder) return null;

  return (
    <MainLayout>
      <PageHeader
        title="Edit Reminder"
        breadcrumbs={[
          { label: 'Reminders', href: '/reminders' },
          { label: reminder.title, href: `/reminders/${id}` },
          { label: 'Edit' },
        ]}
      />

      <div className="p-6 max-w-2xl mx-auto">
        {error && <ErrorMessage error={error as any} onDismiss={() => setError(null)} />}

        <div className="bg-white rounded-lg shadow p-6">
          <ReminderForm
            initialData={reminder}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
            isEditing
          />
        </div>
      </div>
    </MainLayout>
  );
};

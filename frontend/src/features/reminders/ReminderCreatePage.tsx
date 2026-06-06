import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { ReminderForm } from '@/components/forms/ReminderForm';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useCreateReminder } from '@/api/hooks';
import { ReminderFormValues } from '@/lib/validation';
import type { ReminderCreateRequest } from '@/api/types';

export const ReminderCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<any>(null);
  const createMutation = useCreateReminder();

  const handleSubmit = (data: ReminderFormValues) => {
    const payload: ReminderCreateRequest = {
      title: data.title,
      description: data.description || undefined,
      remindAt: data.remindAt,
      priority: (data.priority as 'LOW' | 'MEDIUM' | 'HIGH' | undefined) || undefined,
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

  return (
    <MainLayout>
      <PageHeader
        title="Create Reminder"
        breadcrumbs={[
          { label: 'Reminders', href: '/reminders' },
          { label: 'New' },
        ]}
      />

      <div className="p-6 max-w-2xl mx-auto">
        {error && <ErrorMessage error={error as any} onDismiss={() => setError(null)} />}

        <div className="bg-white rounded-lg shadow p-6">
          <ReminderForm onSubmit={handleSubmit} isLoading={createMutation.isPending} />
        </div>
      </div>
    </MainLayout>
  );
};

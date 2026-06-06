import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { PersonForm } from '@/components/forms/PersonForm';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useCreatePerson } from '@/api/hooks';
import { PersonFormValues } from '@/lib/validation';
import type { PersonRequest } from '@/api/types';

export const PersonCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<any>(null);
  const createMutation = useCreatePerson();

  const handleSubmit = (data: PersonFormValues) => {
    const payload: PersonRequest = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone || undefined,
      birthDate: data.birthDate || undefined,
      gender: (data.gender as 'MALE' | 'FEMALE' | 'OTHER' | undefined) || undefined,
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

  return (
    <MainLayout>
      <PageHeader
        title="Create Contact"
        breadcrumbs={[
          { label: 'Contacts', href: '/persons' },
          { label: 'New' },
        ]}
      />

      <div className="p-6 max-w-2xl mx-auto">
        {error && <ErrorMessage error={error as any} onDismiss={() => setError(null)} />}

        <div className="bg-white rounded-lg shadow p-6">
          <PersonForm onSubmit={handleSubmit} isLoading={createMutation.isPending} />
        </div>
      </div>
    </MainLayout>
  );
};

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { PersonForm } from '@/components/forms/PersonForm';
import { LoadingSpinner } from '@/components/layout/LoadingSpinner';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { usePerson, useUpdatePerson } from '@/api/hooks';
import { PersonFormValues } from '@/lib/validation';
import type { PersonRequest } from '@/api/types';

export const PersonEditPage: React.FC = () => {
  const { id: idParam } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const id = parseInt(idParam!, 10);
  const [error, setError] = useState<any>(null);

  const { data: person, isLoading } = usePerson(id);
  const updateMutation = useUpdatePerson(id);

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

    updateMutation.mutate(payload, {
      onSuccess: () => {
        navigate(`/persons/${id}`);
      },
      onError: (err) => {
        setError(err);
      },
    });
  };

  if (isLoading) return <LoadingSpinner />;
  if (!person) return null;

  return (
    <MainLayout>
      <PageHeader
        title="Edit Contact"
        breadcrumbs={[
          { label: 'Contacts', href: '/persons' },
          { label: `${person.firstName} ${person.lastName}`, href: `/persons/${id}` },
          { label: 'Edit' },
        ]}
      />

      <div className="p-6 max-w-2xl mx-auto">
        {error && <ErrorMessage error={error as any} onDismiss={() => setError(null)} />}

        <div className="bg-white rounded-lg shadow p-6">
          <PersonForm
            initialData={person}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
          />
        </div>
      </div>
    </MainLayout>
  );
};

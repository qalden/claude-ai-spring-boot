import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ReminderFormSchema, ReminderFormValues } from '@/lib/validation';
import { usePersons } from '@/api/hooks';
import { Button } from '@/components/common/Button';
import { FormFieldError } from './FormFieldError';
import { cn } from '@/lib/cn';

interface ReminderFormProps {
  initialData?: Partial<ReminderFormValues>;
  onSubmit: (data: ReminderFormValues) => void;
  isLoading?: boolean;
  apiErrors?: Record<string, string>;
  isEditing?: boolean;
}

export const ReminderForm: React.FC<ReminderFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
  apiErrors = {},
  isEditing = false,
}) => {
  const { data: personsData } = usePersons(0, 100);
  const { control, handleSubmit, formState: { errors }, setError } = useForm<ReminderFormValues>({
    resolver: zodResolver(ReminderFormSchema),
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      remindAt: initialData?.remindAt || '',
      priority: initialData?.priority || 'MEDIUM',
      status: initialData?.status || 'PENDING',
      personId: initialData?.personId || 0,
    },
  });

  React.useEffect(() => {
    Object.entries(apiErrors).forEach(([field, message]) => {
      setError(field as keyof ReminderFormValues, { message });
    });
  }, [apiErrors, setError]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
          Title *
        </label>
        <Controller
          name="title"
          control={control}
          render={({ field }) => (
            <input
              {...field}
              id="title"
              type="text"
              className={cn(
                'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                errors.title ? 'border-red-500' : 'border-slate-300'
              )}
            />
          )}
        />
        <FormFieldError error={errors.title?.message} />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
          Description
        </label>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <textarea
              {...field}
              id="description"
              rows={4}
              className={cn(
                'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition resize-none',
                errors.description ? 'border-red-500' : 'border-slate-300'
              )}
            />
          )}
        />
        <FormFieldError error={errors.description?.message} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="remindAt" className="block text-sm font-medium text-slate-700 mb-1">
            Remind At *
          </label>
          <Controller
            name="remindAt"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="remindAt"
                type="datetime-local"
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.remindAt ? 'border-red-500' : 'border-slate-300'
                )}
              />
            )}
          />
          <FormFieldError error={errors.remindAt?.message} />
        </div>

        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-slate-700 mb-1">
            Priority
          </label>
          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                id="priority"
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.priority ? 'border-red-500' : 'border-slate-300'
                )}
              >
                <option value="">No priority</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            )}
          />
          <FormFieldError error={errors.priority?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="personId" className="block text-sm font-medium text-slate-700 mb-1">
          Person *
        </label>
        <Controller
          name="personId"
          control={control}
          render={({ field }) => (
            <select
              {...field}
              id="personId"
              value={field.value || ''}
              onChange={(e) => field.onChange(Number(e.target.value))}
              className={cn(
                'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                errors.personId ? 'border-red-500' : 'border-slate-300'
              )}
            >
              <option value="">Select a person</option>
              {personsData?.content?.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.firstName} {person.lastName} ({person.email})
                </option>
              ))}
            </select>
          )}
        />
        <FormFieldError error={errors.personId?.message} />
      </div>

      {isEditing && (
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1">
            Status
          </label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                id="status"
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value || undefined)}
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.status ? 'border-red-500' : 'border-slate-300'
                )}
              >
                <option value="">--</option>
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            )}
          />
          <FormFieldError error={errors.status?.message} />
        </div>
      )}

      <div className="flex gap-3 justify-end pt-6">
        <Button variant="outline" type="button" disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading} disabled={isLoading}>
          {isEditing ? 'Update Reminder' : 'Create Reminder'}
        </Button>
      </div>
    </form>
  );
};

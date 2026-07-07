import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PersonFormSchema, PersonFormValues } from '@/lib/validation';
import { Button } from '@/components/common/Button';
import { FormFieldError } from './FormFieldError';
import { cn } from '@/lib/cn';

interface PersonFormProps {
  initialData?: Partial<PersonFormValues>;
  onSubmit: (data: PersonFormValues) => void;
  isLoading?: boolean;
  apiErrors?: Record<string, string>;
}

export const PersonForm: React.FC<PersonFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
  apiErrors = {},
}) => {
  const { control, handleSubmit, formState: { errors }, setError } = useForm<PersonFormValues>({
    resolver: zodResolver(PersonFormSchema),
    defaultValues: {
      firstName: initialData?.firstName || '',
      lastName: initialData?.lastName || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      birthDate: initialData?.birthDate || '',
      gender: initialData?.gender || '',
      street: initialData?.street || '',
      city: initialData?.city || '',
      country: initialData?.country || '',
      zipCode: initialData?.zipCode || '',
    },
  });

  React.useEffect(() => {
    Object.entries(apiErrors).forEach(([field, message]) => {
      setError(field as keyof PersonFormValues, { message });
    });
  }, [apiErrors, setError]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 mb-1">
            First Name *
          </label>
          <Controller
            name="firstName"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="firstName"
                type="text"
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.firstName ? 'border-red-500' : 'border-slate-300'
                )}
              />
            )}
          />
          <FormFieldError error={errors.firstName?.message} />
        </div>

        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 mb-1">
            Last Name *
          </label>
          <Controller
            name="lastName"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="lastName"
                type="text"
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.lastName ? 'border-red-500' : 'border-slate-300'
                )}
              />
            )}
          />
          <FormFieldError error={errors.lastName?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
          Email *
        </label>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <input
              {...field}
              id="email"
              type="email"
              className={cn(
                'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                errors.email ? 'border-red-500' : 'border-slate-300'
              )}
            />
          )}
        />
        <FormFieldError error={errors.email?.message} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
            Phone
          </label>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="phone"
                type="tel"
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.phone ? 'border-red-500' : 'border-slate-300'
                )}
              />
            )}
          />
          <FormFieldError error={errors.phone?.message} />
        </div>

        <div>
          <label htmlFor="birthDate" className="block text-sm font-medium text-slate-700 mb-1">
            Birth Date
          </label>
          <Controller
            name="birthDate"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="birthDate"
                type="date"
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.birthDate ? 'border-red-500' : 'border-slate-300'
                )}
              />
            )}
          />
          <FormFieldError error={errors.birthDate?.message} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="gender" className="block text-sm font-medium text-slate-700 mb-1">
            Gender
          </label>
          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                id="gender"
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                  errors.gender ? 'border-red-500' : 'border-slate-300'
                )}
              >
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            )}
          />
          <FormFieldError error={errors.gender?.message} />
        </div>
      </div>

      <details className="p-4 bg-slate-50 rounded-lg">
        <summary className="font-medium text-slate-900 cursor-pointer hover:text-slate-700">
          Address Information
        </summary>
        <div className="space-y-6 mt-4">
          <div>
            <label htmlFor="street" className="block text-sm font-medium text-slate-700 mb-1">
              Street
            </label>
            <Controller
              name="street"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="street"
                  type="text"
                  className={cn(
                    'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                    errors.street ? 'border-red-500' : 'border-slate-300'
                  )}
                />
              )}
            />
            <FormFieldError error={errors.street?.message} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-slate-700 mb-1">
                City
              </label>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    id="city"
                    type="text"
                    className={cn(
                      'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                      errors.city ? 'border-red-500' : 'border-slate-300'
                    )}
                  />
                )}
              />
              <FormFieldError error={errors.city?.message} />
            </div>

            <div>
              <label htmlFor="zipCode" className="block text-sm font-medium text-slate-700 mb-1">
                Zip Code
              </label>
              <Controller
                name="zipCode"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    id="zipCode"
                    type="text"
                    className={cn(
                      'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition',
                      errors.zipCode ? 'border-red-500' : 'border-slate-300'
                    )}
                  />
                )}
              />
              <FormFieldError error={errors.zipCode?.message} />
            </div>
          </div>

          <div>
            <label htmlFor="country" className="block text-sm font-medium text-slate-700 mb-1">
              Country (ISO code)
            </label>
            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="country"
                  type="text"
                  placeholder="US, UK, FR..."
                  maxLength={2}
                  className={cn(
                    'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition uppercase',
                    errors.country ? 'border-red-500' : 'border-slate-300'
                  )}
                />
              )}
            />
            <FormFieldError error={errors.country?.message} />
          </div>
        </div>
      </details>

      <div className="flex gap-3 justify-end pt-6">
        <Button variant="outline" type="button" disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading} disabled={isLoading}>
          {initialData?.email ? 'Update Contact' : 'Create Contact'}
        </Button>
      </div>
    </form>
  );
};

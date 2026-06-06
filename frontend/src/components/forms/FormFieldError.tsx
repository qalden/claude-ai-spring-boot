import React from 'react';

interface FormFieldErrorProps {
  error?: string;
  id?: string;
}

export const FormFieldError: React.FC<FormFieldErrorProps> = ({ error, id }) => {
  if (!error) return null;

  return (
    <p
      id={id}
      role="alert"
      aria-live="polite"
      className="mt-1 text-sm text-red-600"
    >
      {error}
    </p>
  );
};

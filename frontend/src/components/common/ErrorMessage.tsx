import React from 'react';
import { AxiosError } from 'axios';
import { mapApiError } from '@/lib/api-errors';

interface ErrorMessageProps {
  error: unknown;
  onDismiss?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ error, onDismiss }) => {
  const parsed = mapApiError(error as AxiosError);

  return (
    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium text-red-900 mb-1">{parsed.title}</h3>
          <p className="text-red-800 text-sm">{parsed.message}</p>
          {parsed.fields && Object.keys(parsed.fields).length > 0 && (
            <ul className="mt-2 text-sm text-red-700 space-y-1">
              {Object.entries(parsed.fields).map(([field, message]) => (
                <li key={field}>
                  <strong>{field}:</strong> {message}
                </li>
              ))}
            </ul>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="ml-2 text-red-600 hover:text-red-800 font-medium"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

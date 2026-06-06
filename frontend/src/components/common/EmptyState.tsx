import React from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 space-y-4">
      {icon && <span className="text-6xl text-slate-300" aria-hidden="true">{icon}</span>}
      <h3 className="text-lg font-medium text-slate-900">{title}</h3>
      {description && <p className="text-slate-600 text-center max-w-md">{description}</p>}
      {action && (
        <Button onClick={action.onClick} variant="primary">
          {action.label}
        </Button>
      )}
    </div>
  );
};

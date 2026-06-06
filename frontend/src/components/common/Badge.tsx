import React from 'react';
import { cn } from '@/lib/cn';

type ReminderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';
type ReminderPriority = 'LOW' | 'MEDIUM' | 'HIGH';

interface StatusBadgeProps {
  status: ReminderStatus;
  className?: string;
}

interface PriorityBadgeProps {
  priority: ReminderPriority;
  className?: string;
}

const statusStyles: Record<ReminderStatus, string> = {
  PENDING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
};

const priorityStyles: Record<ReminderPriority, string> = {
  LOW: 'bg-slate-100 text-slate-800',
  MEDIUM: 'bg-amber-100 text-amber-800',
  HIGH: 'bg-red-100 text-red-800',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const statusLabel = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        statusStyles[status],
        className
      )}
    >
      {statusLabel}
    </span>
  );
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
  const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        priorityStyles[priority],
        className
      )}
    >
      {priorityLabel}
    </span>
  );
};

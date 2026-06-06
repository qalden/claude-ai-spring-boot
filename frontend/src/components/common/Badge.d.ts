import React from 'react';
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
export declare const StatusBadge: React.FC<StatusBadgeProps>;
export declare const PriorityBadge: React.FC<PriorityBadgeProps>;
export {};
//# sourceMappingURL=Badge.d.ts.map
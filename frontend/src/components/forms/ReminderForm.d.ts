import React from 'react';
import { ReminderFormValues } from '@/lib/validation';
interface ReminderFormProps {
    initialData?: Partial<ReminderFormValues>;
    onSubmit: (data: ReminderFormValues) => void;
    isLoading?: boolean;
    apiErrors?: Record<string, string>;
    isEditing?: boolean;
}
export declare const ReminderForm: React.FC<ReminderFormProps>;
export {};
//# sourceMappingURL=ReminderForm.d.ts.map
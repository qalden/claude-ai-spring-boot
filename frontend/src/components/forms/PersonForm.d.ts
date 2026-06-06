import React from 'react';
import { PersonFormValues } from '@/lib/validation';
interface PersonFormProps {
    initialData?: Partial<PersonFormValues>;
    onSubmit: (data: PersonFormValues) => void;
    isLoading?: boolean;
    apiErrors?: Record<string, string>;
}
export declare const PersonForm: React.FC<PersonFormProps>;
export {};
//# sourceMappingURL=PersonForm.d.ts.map
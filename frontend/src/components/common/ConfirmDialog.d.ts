import React from 'react';
interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    description: string;
    isDanger?: boolean;
    isLoading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    confirmLabel?: string;
    cancelLabel?: string;
}
export declare const ConfirmDialog: React.FC<ConfirmDialogProps>;
export {};
//# sourceMappingURL=ConfirmDialog.d.ts.map
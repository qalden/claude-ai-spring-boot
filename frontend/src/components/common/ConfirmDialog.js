import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { Button } from './Button';
export const ConfirmDialog = ({ isOpen, title, description, isDanger = false, isLoading = false, onConfirm, onCancel, confirmLabel = 'Confirm', cancelLabel = 'Cancel', }) => {
    const dialogRef = useRef(null);
    const confirmButtonRef = useRef(null);
    useEffect(() => {
        if (!isOpen)
            return;
        confirmButtonRef.current?.focus();
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onCancel();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onCancel]);
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", children: [_jsx("div", { className: "fixed inset-0 bg-black/50", onClick: onCancel }), _jsx("div", { ref: dialogRef, role: "alertdialog", "aria-labelledby": "dialog-title", "aria-describedby": "dialog-description", className: "relative bg-white rounded-lg shadow-xl max-w-sm w-full", children: _jsxs("div", { className: "p-6", children: [_jsx("h2", { id: "dialog-title", className: "text-lg font-semibold text-slate-900 mb-2", children: title }), _jsx("p", { id: "dialog-description", className: "text-slate-600 text-sm mb-6", children: description }), _jsxs("div", { className: "flex gap-3 justify-end", children: [_jsx(Button, { variant: "outline", onClick: onCancel, disabled: isLoading, children: cancelLabel }), _jsx(Button, { ref: confirmButtonRef, variant: isDanger ? 'danger' : 'primary', onClick: onConfirm, isLoading: isLoading, disabled: isLoading, children: confirmLabel })] })] }) })] }));
};
//# sourceMappingURL=ConfirmDialog.js.map
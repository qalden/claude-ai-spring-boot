import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { mapApiError } from '@/lib/api-errors';
export const ErrorMessage = ({ error, onDismiss }) => {
    const parsed = mapApiError(error);
    return (_jsx("div", { className: "mb-4 p-4 bg-red-50 border border-red-200 rounded-lg", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-medium text-red-900 mb-1", children: parsed.title }), _jsx("p", { className: "text-red-800 text-sm", children: parsed.message }), parsed.fields && Object.keys(parsed.fields).length > 0 && (_jsx("ul", { className: "mt-2 text-sm text-red-700 space-y-1", children: Object.entries(parsed.fields).map(([field, message]) => (_jsxs("li", { children: [_jsxs("strong", { children: [field, ":"] }), " ", message] }, field))) }))] }), onDismiss && (_jsx("button", { onClick: onDismiss, className: "ml-2 text-red-600 hover:text-red-800 font-medium", "aria-label": "Dismiss error", children: "\u2715" }))] }) }));
};
//# sourceMappingURL=ErrorMessage.js.map
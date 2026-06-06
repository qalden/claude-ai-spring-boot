import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from './Button';
export const EmptyState = ({ icon, title, description, action, }) => {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center py-12 px-4 space-y-4", children: [icon && _jsx("span", { className: "text-6xl text-slate-300", "aria-hidden": "true", children: icon }), _jsx("h3", { className: "text-lg font-medium text-slate-900", children: title }), description && _jsx("p", { className: "text-slate-600 text-center max-w-md", children: description }), action && (_jsx(Button, { onClick: action.onClick, variant: "primary", children: action.label }))] }));
};
//# sourceMappingURL=EmptyState.js.map
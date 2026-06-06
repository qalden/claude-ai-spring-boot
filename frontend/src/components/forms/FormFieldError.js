import { jsx as _jsx } from "react/jsx-runtime";
export const FormFieldError = ({ error, id }) => {
    if (!error)
        return null;
    return (_jsx("p", { id: id, role: "alert", "aria-live": "polite", className: "mt-1 text-sm text-red-600", children: error }));
};
//# sourceMappingURL=FormFieldError.js.map
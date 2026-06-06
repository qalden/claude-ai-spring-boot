import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/useAuth';
import { KEYCLOAK_URL } from '@/lib/constants';
export const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            const params = new URLSearchParams({
                grant_type: 'password',
                client_id: 'person-api',
                username: email,
                password: password,
            });
            const response = await fetch(`${KEYCLOAK_URL}/realms/spring-boot/protocol/openid-connect/token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params.toString(),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error_description || 'Invalid email or password');
            }
            const data = await response.json();
            login(data.access_token);
            navigate('/persons');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to login');
        }
        finally {
            setIsLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center p-4", children: _jsx("div", { className: "w-full max-w-md", children: _jsxs("div", { className: "bg-white rounded-lg shadow-lg p-8", children: [_jsx("div", { className: "flex justify-center mb-6", children: _jsx("div", { className: "w-12 h-12 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold", children: "PA" }) }), _jsx("h1", { className: "text-2xl font-bold text-center text-slate-900 mb-2", children: "Person API" }), _jsx("p", { className: "text-center text-slate-600 mb-6", children: "Sign in to your account" }), error && (_jsx("div", { className: "mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm", children: error })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-900 mb-2", children: "Email" }), _jsx("input", { type: "email", value: email, onChange: (e) => setEmail(e.target.value), required: true, disabled: isLoading, className: "w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none disabled:bg-slate-50 disabled:cursor-not-allowed", placeholder: "you@example.com" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-900 mb-2", children: "Password" }), _jsx("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), required: true, disabled: isLoading, className: "w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none disabled:bg-slate-50 disabled:cursor-not-allowed", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" })] }), _jsxs("button", { type: "submit", disabled: isLoading, className: "w-full px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors disabled:bg-primary-400 disabled:cursor-not-allowed flex items-center justify-center gap-2", children: [isLoading && _jsx("span", { className: "inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" }), isLoading ? 'Signing in...' : 'Sign in'] })] }), _jsxs("p", { className: "text-center text-slate-600 text-sm mt-6", children: ["Demo credentials:", _jsx("br", {}), "Email: ", _jsx("code", { className: "font-mono text-xs bg-slate-100 px-2 py-1 rounded", children: "user@example.com" }), _jsx("br", {}), "Password: ", _jsx("code", { className: "font-mono text-xs bg-slate-100 px-2 py-1 rounded", children: "password" })] })] }) }) }));
};
//# sourceMappingURL=LoginPage.js.map
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useState, useCallback, useEffect } from 'react';
export const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const storedToken = localStorage.getItem('access_token');
        setToken(storedToken);
        setIsLoading(false);
    }, []);
    const login = useCallback((newToken) => {
        setToken(newToken);
        localStorage.setItem('access_token', newToken);
    }, []);
    const logout = useCallback(() => {
        setToken(null);
        localStorage.removeItem('access_token');
    }, []);
    const getCurrentUser = useCallback(() => {
        if (!token)
            return null;
        try {
            const payload = token.split('.')[1];
            if (!payload)
                return null;
            const decoded = JSON.parse(atob(payload));
            return decoded;
        }
        catch {
            return null;
        }
    }, [token]);
    return (_jsx(AuthContext.Provider, { value: {
            token,
            isAuthenticated: !!token,
            isLoading,
            login,
            logout,
            getCurrentUser,
        }, children: children }));
};
//# sourceMappingURL=AuthContext.js.map
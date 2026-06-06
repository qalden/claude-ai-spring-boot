export interface DecodedToken {
    sub: string;
    tenant: string;
    iat: number;
    exp: number;
    [key: string]: any;
}
export interface AuthContextType {
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (token: string) => void;
    logout: () => void;
    getCurrentUser: () => DecodedToken | null;
}
export declare const AuthContext: import("react").Context<AuthContextType | undefined>;
export declare const AuthProvider: React.FC<{
    children: React.ReactNode;
}>;
//# sourceMappingURL=AuthContext.d.ts.map
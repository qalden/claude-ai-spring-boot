export interface ParsedError {
    title: string;
    message: string;
    fields?: Record<string, string>;
    status?: number;
}
export declare const mapApiError: (error: unknown) => ParsedError;
//# sourceMappingURL=api-errors.d.ts.map
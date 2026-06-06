import React from 'react';
interface PaginationProps {
    page: number;
    totalPages: number;
    size: number;
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
}
export declare const Pagination: React.FC<PaginationProps>;
export {};
//# sourceMappingURL=Pagination.d.ts.map
import { ReactNode } from 'react';
interface PageHeaderProps {
    title: string;
    breadcrumbs?: Array<{
        label: string;
        href?: string;
    }>;
    action?: ReactNode;
}
export declare const PageHeader: React.FC<PageHeaderProps>;
export {};
//# sourceMappingURL=PageHeader.d.ts.map
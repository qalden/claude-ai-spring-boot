import { ReactNode } from 'react';
import { useLocation, Link } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  action?: ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, breadcrumbs, action }) => {
  return (
    <div className="border-b border-slate-200">
      <div className="px-6 py-4">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 mb-4 text-sm">
            {breadcrumbs.map((crumb, i) => (
              <div key={i} className="flex items-center gap-2">
                {crumb.href ? (
                  <Link to={crumb.href} className="text-brand-primary hover:text-brand-primary-hover">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-slate-600">{crumb.label}</span>
                )}
                {i < breadcrumbs.length - 1 && <span className="text-slate-400">/</span>}
              </div>
            ))}
          </nav>
        )}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {action && <div>{action}</div>}
        </div>
      </div>
    </div>
  );
};

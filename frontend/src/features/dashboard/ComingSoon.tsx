import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';

interface ComingSoonProps {
  title: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
}

export const ComingSoon: React.FC<ComingSoonProps> = ({ title, breadcrumbs }) => {
  return (
    <MainLayout>
      <PageHeader title={title} breadcrumbs={breadcrumbs} />
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="text-6xl mb-4">🚀</div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Coming Soon</h2>
          <p className="text-slate-600 mb-6">This feature is under development</p>
          <a href="/dashboard" className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            Back to Dashboard
          </a>
        </div>
      </div>
    </MainLayout>
  );
};

import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { usePersons, useReminders } from '@/api/hooks';

export const DashboardPage: React.FC = () => {
  const { data: personsData } = usePersons(0, 1);
  const { data: remindersData } = useReminders(0, 1);
  const { data: pendingRemindersData } = useReminders(0, 100, undefined, 'PENDING');

  return (
    <MainLayout>
      <PageHeader title="Dashboard" breadcrumbs={[{ label: 'Dashboard' }]} />
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-primary-600">
            <p className="text-slate-600 text-sm font-medium mb-2">Total Contacts</p>
            <p className="text-3xl font-bold text-slate-900">{personsData?.totalElements || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <p className="text-slate-600 text-sm font-medium mb-2">Total Reminders</p>
            <p className="text-3xl font-bold text-slate-900">{remindersData?.totalElements || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-amber-500">
            <p className="text-slate-600 text-sm font-medium mb-2">Pending Reminders</p>
            <p className="text-3xl font-bold text-slate-900">{pendingRemindersData?.totalElements || 0}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <p className="text-slate-600 text-sm font-medium mb-2">Status</p>
            <p className="text-lg font-bold text-green-600">Active</p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <a href="/persons" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
              View Contacts
            </a>
            <a href="/persons/new" className="px-4 py-2 bg-slate-200 text-slate-900 rounded-lg hover:bg-slate-300 transition-colors">
              Add Contact
            </a>
            <a href="/reminders" className="px-4 py-2 bg-slate-200 text-slate-900 rounded-lg hover:bg-slate-300 transition-colors">
              View Reminders
            </a>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

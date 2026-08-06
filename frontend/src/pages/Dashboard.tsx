import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ComplaintService } from '../services/complaintService';
import { useQuery } from '@tanstack/react-query';
import { FiPlus, FiClock, FiCheckCircle, FiAlertTriangle, FiTrendingUp, FiClipboardList } from 'react-icons/fi';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();
  const [stats, setStats] = useState<{
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
  }>({ total: 0, pending: 0, inProgress: 0, resolved: 0 });

  const { data: complaints = [] } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => ComplaintService.getAll(),
  });

  const recentComplaints = complaints.slice(0, 5);

  return (
    <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back, {user?.name || 'User'}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Here&apos;s what&apos;s happening with your complaints today.
            </p>
          </div>
          <Link
            to="/complaint/new"
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <FiPlus className="mr-2 h-5 w-5" />
            New Complaint
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Complaints"
            value={complaints.length}
            icon={<FiClipboardList className="h-6 w-6" />}
            color="blue"
          />
          <StatCard
            title="Pending"
            value={complaints.filter(c => c.status === 'pending').length}
            icon={<FiClock className="h-6 w-6" />}
            color="yellow"
          />
          <StatCard
            title="In Progress"
            value={complaints.filter(c => c.status === 'in-progress').length}
            icon={<FiAlertTriangle className="h-6 w-6" />}
            color="orange"
          />
          <StatCard
            title="Resolved"
            value={complaints.filter(c => c.status === 'resolved').length}
            icon={<FiCheckCircle className="h-6 w-6" />}
            color="green"
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Complaints</h2>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentComplaints.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                No complaints yet. <Link to="/complaint/new" className="text-primary-600 hover:text-primary-700">Create your first complaint</Link>
              </div>
            ) : (
              recentComplaints.map((complaint) => (
                <Link
                  key={complaint.id}
                  to={`/complaint/${complaint.id}`}
                  className="block px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {complaint.title}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {complaint.description}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <StatusBadge status={complaint.status} />
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(complaint.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <Link to="/complaints" className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View all complaints →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'blue' | 'yellow' | 'orange' | 'green';
}> = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    yellow: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
    orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    green: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{title}</dt>
            <dd className="text-2xl font-bold text-gray-900 dark:text-white">{value}</dd>
          </dl>
        </div>
      </div>
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    'in-progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
};

export default Dashboard;
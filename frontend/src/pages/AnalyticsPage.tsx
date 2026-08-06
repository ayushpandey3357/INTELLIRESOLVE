import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { FiBarChart2, FiTrendingUp, FiUsers, FiAlertCircle, FiCheckCircle, FiClock } from 'react-icons/fi';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';

const AnalyticsPage: React.FC = () => {
  const { resolvedTheme } = useTheme();

  // Sample analytics data
  const totalComplaints = 245;
  const resolvedComplaints = 189;
  const avgResolutionTime = 2.4;
  const categoryDistribution = [
    { name: 'Technical', value: 40 },
    { name: 'Billing', value: 25 },
    { name: 'Service', value: 20 },
    { name: 'Product', value: 15 },
  ];

  const statusDistribution = [
    { name: 'Resolved', value: 77 },
    { name: 'In Progress', value: 15 },
    { name: 'Pending', value: 8 },
  ];

  const monthlyTrend = [
    { month: 'Jan', complaints: 65 },
    { month: 'Feb', complaints: 59 },
    { month: 'Mar', complaints: 80 },
    { month: 'Apr', complaints: 81 },
    { month: 'May', complaints: 56 },
    { month: 'Jun', complaints: 100 },
  ];

  const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b'];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Analytics Dashboard
        </h1>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <SummaryCard
            icon={<FiBarChart2 className="h-5 w-5" />}
            title="Total Complaints"
            value={totalComplaints}
            color="blue"
          />
          <SummaryCard
            icon={<FiCheckCircle className="h-5 w-5" />}
            title="Resolved"
            value={resolvedComplaints}
            color="green"
          />
          <SummaryCard
            icon={<FiClock className="h-5 w-5" />}
            title="Avg Resolution"
            value={`${avgResolutionTime}h`}
            color="indigo"
          />
          <SummaryCard
            icon={<FiAlertCircle className="h-5 w-5" />}
            title="Pending"
            value={totalComplaints - resolvedComplaints}
            color="red"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Category Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FiTrendingUp className="mr-2 h-5 w-5" />
              Complaint Categories
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Status Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FiCheckCircle className="mr-2 h-5 w-5" />
              Status Distribution
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Trend */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FiTrendingUp className="mr-2 h-5 w-5" />
              Monthly Trend
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="complaints" stroke="#3b82f6" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const SummaryCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  value: string | number;
  color: 'blue' | 'green' | 'red' | 'indigo' | 'yellow';
}> = ({ icon, title, value, color }) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    indigo: 'bg-indigo-100 text-indigo-600',
    yellow: 'bg-yellow-100 text-yellow-600',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-3 rounded-lg ${colorMap[color]}`}>
          {icon}
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</dt>
            <dd className="text-2xl font-bold text-gray-900 dark:text-white">{value}</dd>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
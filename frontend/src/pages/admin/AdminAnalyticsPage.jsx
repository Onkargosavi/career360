import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, StatCard } from '../../components/UI';

export const AdminAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/analytics')
      .then(({ data }) => setAnalytics(data.analytics))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform analytics..." />;
  if (error) return <ErrorAlert message={error} />;
  if (!analytics) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Analytics</h1>
        <p className="text-sm text-slate-500">Real-time database metrics across students, assessments, and AI usage.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={analytics.totalStudents} color="blue" />
        <StatCard title="Quiz Attempts" value={analytics.totalQuizAttempts} color="green" />
        <StatCard title="Resume Analyses" value={analytics.totalResumeAnalyses} color="purple" />
        <StatCard title="Mock Interviews" value={analytics.totalInterviews} color="amber" />
      </div>

      <div className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4">Selected Career Distribution</h2>
        {analytics.careerDistribution?.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No students have selected a career yet.</p>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.careerDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="careerName" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Students" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

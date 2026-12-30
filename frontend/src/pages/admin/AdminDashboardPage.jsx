import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Compass, ClipboardCheck, Briefcase, FileText, Mic, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, StatCard } from '../../components/UI';

export const AdminDashboardPage = () => {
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

  if (loading) return <LoadingSpinner label="Loading admin dashboard..." />;
  if (error) return <ErrorAlert message={error} />;
  if (!analytics) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Administrator Dashboard</h1>
        <p className="text-sm text-slate-500">Manage platform content, students, and monitor activity.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Registered Students"
          value={analytics.totalStudents}
          subtitle={`${analytics.activeStudents} active`}
          icon={Users}
          color="blue"
        />
        <StatCard title="Careers & Skills" value={`${analytics.totalCareers} / ${analytics.totalSkills}`} icon={Compass} color="purple" />
        <StatCard title="Quiz Attempts" value={analytics.totalQuizAttempts} subtitle={`${analytics.totalQuizzes} quizzes`} icon={ClipboardCheck} color="green" />
        <StatCard title="Active Jobs" value={analytics.totalJobs} icon={Briefcase} color="amber" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard title="Resume Analyses" value={analytics.totalResumeAnalyses} icon={FileText} color="blue" />
        <StatCard title="Mock Interviews" value={analytics.totalInterviews} icon={Mic} color="purple" />
        <StatCard title="Gemini AI Calls" value={analytics.aiUsageCount} icon={Sparkles} color="green" />
      </div>

      <div className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4">Quick Management</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { to: '/admin/users', label: 'Manage Students' },
            { to: '/admin/careers', label: 'Manage Careers' },
            { to: '/admin/skills', label: 'Skills & Mappings' },
            { to: '/admin/quizzes', label: 'Manage Quizzes' },
            { to: '/admin/resources', label: 'Manage Resources' },
            { to: '/admin/jobs', label: 'Manage Jobs' },
            { to: '/admin/interview-questions', label: 'Interview Bank' },
            { to: '/admin/analytics', label: 'Platform Analytics' },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="btn-secondary justify-start">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

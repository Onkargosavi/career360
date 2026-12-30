import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Compass,
  Award,
  CheckCircle2,
  BookOpen,
  AlertTriangle,
  FileText,
  Mic,
  Briefcase,
  ArrowRight,
  Clock,
} from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, StatCard, Badge } from '../components/UI';

export const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/dashboard/student');
      setData(res.data.dashboard);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading your career readiness dashboard..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchDashboard} />;
  if (!data) return null;

  const { student, readiness, quizPerformance, resumeStatus, latestInterview, roadmapProgress, recommendedJobs, recentActivities } = data;
  const skills = readiness.skillCounts;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-6 sm:p-8 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
              Student Dashboard
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">Welcome back, {student.name}!</h1>
            <p className="text-sm text-blue-100 mt-1.5">
              {student.selectedCareer ? (
                <>
                  Target Career: <span className="font-semibold text-white">{student.selectedCareer.name}</span> ({student.selectedCareer.category})
                </>
              ) : (
                'You have not selected a target career yet. Explore careers or take the Career Finder questionnaire.'
              )}
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/15 backdrop-blur rounded-2xl px-5 py-4 shrink-0">
            <div>
              <p className="text-xs text-blue-100 font-medium">Readiness Score</p>
              <p className="text-3xl font-extrabold">{readiness.overallScore}<span className="text-base font-normal text-blue-200">/100</span></p>
              <p className="text-[10px] text-blue-100 mt-0.5">Estimated indicator</p>
            </div>
            <Link to={student.selectedCareer ? '/progress' : '/careers'} className="px-3.5 py-2 rounded-xl bg-white text-blue-700 text-xs font-bold hover:bg-blue-50 transition">
              {student.selectedCareer ? 'Full Report' : 'Select Career'}
            </Link>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Required Skills"
          value={skills.totalRequiredSkills}
          subtitle={`${skills.masteredCount} mastered • ${skills.learningCount} learning`}
          icon={Award}
          color="blue"
        />
        <StatCard
          title="Missing Skills"
          value={skills.missingCount}
          subtitle="Needs assessment or study"
          icon={AlertTriangle}
          color="amber"
        />
        <StatCard
          title="Quiz Average"
          value={`${quizPerformance.averageScore}%`}
          subtitle={`${quizPerformance.totalAttempts} attempts recorded`}
          icon={CheckCircle2}
          color="green"
        />
        <StatCard
          title="Roadmap Progress"
          value={`${roadmapProgress.progressPercentage}%`}
          subtitle={
            roadmapProgress.exists
              ? `${roadmapProgress.completedTasks}/${roadmapProgress.totalTasks} tasks done`
              : 'No roadmap generated yet'
          }
          icon={BookOpen}
          color="purple"
        />
      </div>

      {/* Charts & Breakdown */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Career Readiness Breakdown</h2>
              <p className="text-xs text-slate-500">{readiness.disclaimer}</p>
            </div>
            <Link to="/skill-analysis" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              Skill Gaps <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readiness.breakdown} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
                <YAxis dataKey="category" type="category" width={155} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" name="Score (%)" fill="#4f46e5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Cards */}
        <div className="space-y-4">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Resume Analysis</h3>
              </div>
              <Badge variant={resumeStatus.analyzed ? 'green' : 'slate'}>
                {resumeStatus.analyzed ? `${resumeStatus.score}/100` : 'Pending'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {resumeStatus.analyzed
                ? `Latest file: ${resumeStatus.fileName}`
                : 'Upload your PDF resume for AI feedback and job matching.'}
            </p>
            <Link
              to={resumeStatus.analyzed ? `/resume-report/${resumeStatus.analysisId}` : '/resume-analyzer'}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              {resumeStatus.analyzed ? 'View Report' : 'Analyze Resume'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Mic className="w-5 h-5 text-violet-600" />
                <h3 className="text-sm font-bold text-slate-900">Mock Interview</h3>
              </div>
              <Badge variant={latestInterview ? 'purple' : 'slate'}>
                {latestInterview ? `${latestInterview.score}/100` : 'Not Taken'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {latestInterview
                ? `Latest: ${latestInterview.roleTitle}`
                : 'Practice AI-evaluated technical and HR interview questions.'}
            </p>
            <Link
              to={latestInterview ? `/interview-report/${latestInterview._id}` : '/mock-interview'}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline"
            >
              {latestInterview ? 'View Latest Report' : 'Start Practice'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="card-surface p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Next Recommended Actions</h3>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {readiness.suggestions.slice(0, 3).map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recommended Jobs & Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              Job Recommendations
            </h2>
            <Link to="/jobs" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>
          {recommendedJobs.length === 0 ? (
            <p className="text-sm text-slate-500">No job listings available yet.</p>
          ) : (
            <div className="space-y-3">
              {recommendedJobs.map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="block p-3.5 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">{job.company} • {job.location}</p>
                    </div>
                    <Badge variant="blue">{job.experienceLevel}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-violet-600" />
              Recent Activity
            </h2>
            <Link to="/progress" className="text-xs font-semibold text-blue-600 hover:underline">
              History
            </Link>
          </div>
          {recentActivities.length === 0 ? (
            <div className="text-sm text-slate-500 py-6 text-center">
              No activity recorded yet. Start by exploring{' '}
              <Link to="/careers" className="text-blue-600 font-semibold underline">
                Careers
              </Link>{' '}
              or taking a{' '}
              <Link to="/assessments" className="text-blue-600 font-semibold underline">
                Skill Quiz
              </Link>
              .
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivities.map((act, idx) => (
                <Link
                  key={idx}
                  to={act.link}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition"
                >
                  <span className="text-sm font-medium text-slate-800">{act.title}</span>
                  <span className="text-xs text-slate-400">
                    {new Date(act.date).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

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
  Award,
  CheckCircle2,
  BookOpen,
  AlertTriangle,
  FileText,
  Mic,
  Briefcase,
  ArrowRight,
  Clock,
  Sparkles,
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

  const {
    student,
    readiness,
    quizPerformance,
    resumeStatus,
    latestInterview,
    roadmapProgress,
    recommendedJobs,
    recentActivities,
  } = data;
  const skills = readiness.skillCounts;

  return (
    <div className="space-y-6">
      {/* Midnight Navy & Gold Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0B132B] p-6 sm:p-8 text-white shadow-lg border border-[#D4A853]/30">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 12% 20%, #D4A853 0%, transparent 45%), radial-gradient(circle at 90% 80%, #1E3A8A 0%, transparent 45%)',
          }}
        />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D4A853]/40 text-[#E2B866] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Student Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-3 tracking-tight text-white">
              Welcome back, <span className="text-[#E2B866]">{student.name}</span>!
            </h1>
            <p className="text-sm text-slate-300 mt-1.5">
              {student.selectedCareer ? (
                <>
                  Target Career:{' '}
                  <span className="font-semibold text-white">{student.selectedCareer.name}</span>{' '}
                  <span className="text-slate-400">({student.selectedCareer.category})</span>
                </>
              ) : (
                'You have not selected a target career yet. Explore careers or take the Career Finder questionnaire.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-5 bg-white/10 backdrop-blur-md border border-[#D4A853]/35 rounded-2xl px-5 py-4 shrink-0">
            <div>
              <p className="text-xs text-[#E2B866] font-semibold uppercase tracking-wider">
                Readiness Score
              </p>
              <p className="text-3xl font-extrabold text-white mt-0.5">
                {readiness.overallScore}
                <span className="text-base font-normal text-slate-300">/100</span>
              </p>
              <p className="text-[10px] text-slate-300 mt-0.5">Estimated indicator</p>
            </div>
            <Link
              to={student.selectedCareer ? '/progress' : '/careers'}
              className="px-4 py-2.5 rounded-xl bg-[#D4A853] hover:bg-[#C3963F] text-[#0B132B] text-xs font-bold transition shadow-sm"
            >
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
          color="navy"
        />
        <StatCard
          title="Missing Skills"
          value={skills.missingCount}
          subtitle="Needs assessment or study"
          icon={AlertTriangle}
          color="gold"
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
          color="navy"
        />
      </div>

      {/* Charts & Status Cards */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0B132B]">Career Readiness Breakdown</h2>
              <p className="text-xs text-slate-500 mt-0.5">{readiness.disclaimer}</p>
            </div>
            <Link
              to="/skill-analysis"
              className="text-xs font-bold text-[#B4833E] hover:text-[#0B132B] flex items-center gap-1 transition-colors"
            >
              Skill Gaps <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readiness.breakdown} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis
                  dataKey="category"
                  type="category"
                  width={160}
                  tick={{ fontSize: 11, fill: '#0B132B', fontWeight: 500 }}
                />
                <Tooltip />
                <Bar dataKey="score" name="Score (%)" fill="#0B132B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Cards */}
        <div className="space-y-4">
          <div className="card-surface p-5 hover:border-[#D4A853]/60 transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#0B132B]">Resume Analysis</h3>
              </div>
              <Badge variant={resumeStatus.analyzed ? 'green' : 'slate'}>
                {resumeStatus.analyzed ? `${resumeStatus.score}/100` : 'Pending'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-2.5">
              {resumeStatus.analyzed
                ? `Latest file: ${resumeStatus.fileName}`
                : 'Upload your PDF resume for AI feedback and job matching.'}
            </p>
            <Link
              to={resumeStatus.analyzed ? `/resume-report/${resumeStatus.analysisId}` : '/resume-analyzer'}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#B4833E] hover:text-[#0B132B] transition-colors"
            >
              {resumeStatus.analyzed ? 'View Report' : 'Analyze Resume'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="card-surface p-5 hover:border-[#D4A853]/60 transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center">
                  <Mic className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#0B132B]">Mock Interview</h3>
              </div>
              <Badge variant={latestInterview ? 'amber' : 'slate'}>
                {latestInterview ? `${latestInterview.score}/100` : 'Not Taken'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-2.5">
              {latestInterview
                ? `Latest: ${latestInterview.roleTitle}`
                : 'Practice AI-evaluated technical and HR interview questions.'}
            </p>
            <Link
              to={latestInterview ? `/interview-report/${latestInterview._id}` : '/mock-interview'}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#B4833E] hover:text-[#0B132B] transition-colors"
            >
              {latestInterview ? 'View Latest Report' : 'Start Practice'} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="card-surface p-5">
            <h3 className="text-sm font-bold text-[#0B132B] mb-2.5">Next Recommended Actions</h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {readiness.suggestions.slice(0, 3).map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B4833E] mt-1.5 shrink-0" />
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
            <h2 className="text-base font-bold text-[#0B132B] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#B4833E]" />
              Job Recommendations
            </h2>
            <Link to="/jobs" className="text-xs font-bold text-[#B4833E] hover:text-[#0B132B]">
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
                  className="block p-3.5 rounded-xl border border-slate-200/80 bg-[#FAF9F6] hover:border-[#D4A853] transition"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">{job.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {job.company} • {job.location}
                      </p>
                    </div>
                    <Badge variant="amber">{job.experienceLevel}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0B132B] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#B4833E]" />
              Recent Activity
            </h2>
            <Link to="/progress" className="text-xs font-bold text-[#B4833E] hover:text-[#0B132B]">
              History
            </Link>
          </div>
          {recentActivities.length === 0 ? (
            <div className="text-sm text-slate-500 py-6 text-center">
              No activity recorded yet. Start by exploring{' '}
              <Link to="/careers" className="text-[#B4833E] font-bold underline">
                Careers
              </Link>{' '}
              or taking a{' '}
              <Link to="/assessments" className="text-[#B4833E] font-bold underline">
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
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/70 hover:border-[#D4A853] transition"
                >
                  <span className="text-sm font-semibold text-[#0B132B]">{act.title}</span>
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

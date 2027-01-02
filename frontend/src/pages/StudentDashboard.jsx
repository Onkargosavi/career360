import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  Target,
  Compass,
} from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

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

  // SVG circular gauge math
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readiness.overallScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Top Bento Cockpit: 7-col Welcome + KPIs | 5-col Animated Readiness Gauge */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: Navy Executive Cockpit */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-[#0B132B] p-6 sm:p-8 text-white shadow-xl border border-[#D4A853]/30 flex flex-col justify-between animate-fade-up">
          {/* Subtle animated orbital ring in background */}
          <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full border border-dashed border-[#D4A853]/20 animate-spin-slow" />
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle at 15% 20%, #D4A853 0%, transparent 45%)',
            }}
          />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D4A853]/40 text-[#E2B866] text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3 h-3" /> Student Cockpit
              </span>
              {student.selectedCareer && (
                <Link
                  to="/careers"
                  className="text-xs font-semibold text-slate-300 hover:text-[#E2B866] transition-colors flex items-center gap-1"
                >
                  <Compass className="w-3.5 h-3.5" /> Switch Career
                </Link>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold mt-4 tracking-tight text-white">
              Welcome back, <span className="text-[#E2B866]">{student.name}</span>!
            </h1>
            <p className="text-sm text-slate-300 mt-1.5">
              {student.selectedCareer ? (
                <>
                  Target Track:{' '}
                  <span className="font-semibold text-white">{student.selectedCareer.name}</span>{' '}
                  <span className="text-slate-400">({student.selectedCareer.category})</span>
                </>
              ) : (
                'Select a target career in Career Explorer to unlock personalized skill tracking.'
              )}
            </p>
          </div>

          {/* Embedded 4-Tile KPI Strip */}
          <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7">
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur border border-white/10 hover:border-[#D4A853]/50 transition-all hover:-translate-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Required</p>
              <p className="text-2xl font-extrabold text-white mt-1">{skills.totalRequiredSkills}</p>
              <p className="text-[11px] text-[#E2B866] mt-0.5">Total skills</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur border border-white/10 hover:border-[#D4A853]/50 transition-all hover:-translate-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Mastered</p>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">{skills.masteredCount}</p>
              <p className="text-[11px] text-slate-300 mt-0.5">{skills.learningCount} learning</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur border border-white/10 hover:border-[#D4A853]/50 transition-all hover:-translate-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Missing</p>
              <p className="text-2xl font-extrabold text-amber-300 mt-1">{skills.missingCount}</p>
              <p className="text-[11px] text-slate-300 mt-0.5">To assess</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur border border-white/10 hover:border-[#D4A853]/50 transition-all hover:-translate-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Quiz Avg</p>
              <p className="text-2xl font-extrabold text-white mt-1">{quizPerformance.averageScore}%</p>
              <p className="text-[11px] text-slate-300 mt-0.5">{quizPerformance.totalAttempts} attempts</p>
            </div>
          </div>

          <div className="relative mt-6 pt-5 border-t border-white/10 flex flex-wrap gap-3">
            <Link
              to="/assessments"
              className="px-4 py-2.5 rounded-xl bg-[#D4A853] hover:bg-[#C3963F] text-[#0B132B] text-xs font-bold transition-all hover:scale-[1.02] inline-flex items-center gap-1.5"
            >
              Take Skill Quiz <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/skill-analysis"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold transition inline-flex items-center gap-1.5"
            >
              <Target className="w-3.5 h-3.5 text-[#E2B866]" /> View Skill Gaps
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Animated Circular Readiness Gauge + Pillar Bars */}
        <div className="lg:col-span-5 card-surface p-6 sm:p-7 flex flex-col justify-between animate-fade-up border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#0B132B]">Career Readiness</h2>
              <p className="text-[11px] text-slate-500">Estimated preparation indicator</p>
            </div>
            <Link
              to="/progress"
              className="text-xs font-bold text-[#B4833E] hover:text-[#0B132B] inline-flex items-center gap-1 transition-colors"
            >
              Full Report <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Animated SVG Ring */}
          <div className="flex items-center gap-6 my-5">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  stroke="#f1f5f9"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  stroke="url(#navyGoldGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="navyGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0B132B" />
                    <stop offset="100%" stopColor="#D4A853" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-[#0B132B] leading-none">
                  {readiness.overallScore}
                </span>
                <span className="text-[11px] font-semibold text-slate-400 mt-1">out of 100</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5">
              {readiness.breakdown.map((b) => (
                <div key={b.category}>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                    <span className="truncate pr-2">{b.category}</span>
                    <span className="text-[#0B132B]">{b.score}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0B132B] to-[#D4A853] transition-all duration-700"
                      style={{ width: `${Math.max(b.score, 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-3">
            {readiness.disclaimer}
          </p>
        </div>
      </div>

      {/* Middle Row: 3 Interactive Action Modules with Hover Lift & Gold Sweep */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Roadmap Tile */}
        <div className="group relative card-surface p-6 hover:-translate-y-1 hover:shadow-lg hover:border-[#D4A853]/60 transition-all duration-300 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center group-hover:scale-110 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <Badge variant={roadmapProgress.progressPercentage > 0 ? 'green' : 'slate'}>
              {roadmapProgress.progressPercentage}% Done
            </Badge>
          </div>
          <h3 className="text-base font-bold text-[#0B132B]">Learning Roadmap</h3>
          <p className="text-xs text-slate-500 mt-1">
            {roadmapProgress.exists
              ? `${roadmapProgress.completedTasks} of ${roadmapProgress.totalTasks} tasks completed`
              : 'Generate a personalized roadmap tailored to your skill gaps.'}
          </p>
          <div className="w-full h-2 rounded-full bg-slate-100 mt-4 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#D4A853] transition-all duration-700"
              style={{ width: `${roadmapProgress.progressPercentage}%` }}
            />
          </div>
          <Link
            to="/roadmap"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#B4833E] group-hover:text-[#0B132B] transition-colors"
          >
            {roadmapProgress.exists ? 'Continue Roadmap' : 'Create Roadmap'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-[#0B132B] to-[#D4A853] group-hover:w-full transition-all duration-300" />
        </div>

        {/* Resume Tile */}
        <div className="group relative card-surface p-6 hover:-translate-y-1 hover:shadow-lg hover:border-[#D4A853]/60 transition-all duration-300 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <Badge variant={resumeStatus.analyzed ? 'green' : 'slate'}>
                {resumeStatus.analyzed ? `${resumeStatus.score}/100` : 'Pending'}
              </Badge>
            </div>
            <h3 className="text-base font-bold text-[#0B132B]">AI Resume Analyzer</h3>
            <p className="text-xs text-slate-500 mt-1">
              {resumeStatus.analyzed
                ? `Latest file: ${resumeStatus.fileName}`
                : 'Upload your PDF resume for Gemini AI feedback & job matching.'}
            </p>
          </div>
          <Link
            to={resumeStatus.analyzed ? `/resume-report/${resumeStatus.analysisId}` : '/resume-analyzer'}
            className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#B4833E] group-hover:text-[#0B132B] transition-colors"
          >
            {resumeStatus.analyzed ? 'View Report' : 'Analyze Resume'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-[#0B132B] to-[#D4A853] group-hover:w-full transition-all duration-300" />
        </div>

        {/* Mock Interview Tile */}
        <div className="group relative card-surface p-6 hover:-translate-y-1 hover:shadow-lg hover:border-[#D4A853]/60 transition-all duration-300 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Mic className="w-5 h-5" />
              </div>
              <Badge variant={latestInterview ? 'amber' : 'slate'}>
                {latestInterview ? `${latestInterview.score}/100` : 'Not Taken'}
              </Badge>
            </div>
            <h3 className="text-base font-bold text-[#0B132B]">AI Mock Interview</h3>
            <p className="text-xs text-slate-500 mt-1">
              {latestInterview
                ? `Latest session: ${latestInterview.roleTitle}`
                : 'Practice Technical, HR, Behavioral & Scenario questions.'}
            </p>
          </div>
          <Link
            to={latestInterview ? `/interview-report/${latestInterview._id}` : '/mock-interview'}
            className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#B4833E] group-hover:text-[#0B132B] transition-colors"
          >
            {latestInterview ? 'View Latest Report' : 'Start Practice'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-[#0B132B] to-[#D4A853] group-hover:w-full transition-all duration-300" />
        </div>
      </div>

      {/* Bottom Row: 3-Column Bento (Next Actions | Jobs | Activity Timeline) */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Next Actions */}
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B132B] flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-[#B4833E]" />
            Next Recommended Actions
          </h2>
          <div className="space-y-2.5">
            {readiness.suggestions.map((s, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/70 text-xs text-slate-700 flex items-start gap-2.5"
              >
                <span className="w-5 h-5 rounded-full bg-[#0B132B] text-[#E2B866] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Job Recommendations */}
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0B132B] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#B4833E]" />
              Job Matches
            </h2>
            <Link to="/jobs" className="text-xs font-bold text-[#B4833E] hover:text-[#0B132B]">
              View All
            </Link>
          </div>
          {recommendedJobs.length === 0 ? (
            <p className="text-sm text-slate-500">No job listings available yet.</p>
          ) : (
            <div className="space-y-3">
              {recommendedJobs.slice(0, 3).map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="block p-3.5 rounded-xl border border-slate-200/80 bg-[#FAF9F6] hover:border-[#D4A853] hover:translate-x-1 transition-all"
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

        {/* Activity Timeline */}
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
            <div className="text-sm text-slate-500 py-8 text-center">
              No activity recorded yet. Start with a{' '}
              <Link to="/assessments" className="text-[#B4833E] font-bold underline">
                Skill Quiz
              </Link>
              .
            </div>
          ) : (
            <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {recentActivities.map((act, idx) => (
                <Link key={idx} to={act.link} className="block relative group">
                  <span className="absolute -left-[19px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#D4A853] ring-4 ring-white group-hover:scale-125 transition-transform" />
                  <p className="text-xs font-bold text-[#0B132B] group-hover:text-[#B4833E] transition-colors">
                    {act.title}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(act.date).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

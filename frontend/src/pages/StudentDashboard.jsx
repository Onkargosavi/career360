import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  Layers,
} from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

const AnimatedNumber = ({ value, suffix = '' }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    if (target === 0) {
      setDisplay(0);
      return;
    }
    let start = 0;
    const duration = 700;
    const startTime = performance.now();

    let rafId;
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * target);
      setDisplay(start);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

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

  const statCards = [
    {
      label: 'Required Skills',
      value: skills.totalRequiredSkills,
      suffix: '',
      sub: 'Core & additional track skills',
      icon: Layers,
      iconBg: 'bg-[#0B132B] text-[#E2B866]',
      cardBg: 'from-white to-slate-50/80',
    },
    {
      label: 'Mastered Skills',
      value: skills.masteredCount,
      suffix: '',
      sub: `${skills.learningCount} currently learning`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
      cardBg: 'from-white to-emerald-50/30',
    },
    {
      label: 'Missing Skills',
      value: skills.missingCount,
      suffix: '',
      sub: 'Needs quiz assessment or study',
      icon: AlertTriangle,
      iconBg: 'bg-amber-50 text-[#B4833E] border border-amber-200/70',
      cardBg: 'from-white to-amber-50/30',
    },
    {
      label: 'Quiz Average',
      value: quizPerformance.averageScore,
      suffix: '%',
      sub: `${quizPerformance.totalAttempts} attempts recorded`,
      icon: Award,
      iconBg: 'bg-[#0B132B] text-[#E2B866]',
      cardBg: 'from-white to-slate-50/80',
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-7"
    >
      {/* Full-Width Executive Welcome Hero */}
      <motion.section
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B132B] via-[#111D3F] to-[#0B132B] animate-gradient-shift p-6 sm:p-9 text-white shadow-xl border border-[#D4A853]/30"
      >
        {/* Subtle AI-Inspired Decorative Orbital Graphic */}
        <div className="pointer-events-none hidden md:flex items-center justify-center absolute -right-12 -top-12 w-80 h-80 opacity-25">
          <div className="absolute inset-0 rounded-full border border-dashed border-[#D4A853] animate-spin-slow" />
          <div className="absolute inset-10 rounded-full border border-white/30 animate-spin-reverse-slow" />
          <div className="w-24 h-24 rounded-full bg-[#D4A853]/25 blur-2xl" />
        </div>

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D4A853]/40 text-[#E2B866] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> AI Career Command Center
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold mt-4 tracking-tight text-white">
              Welcome back, <span className="text-[#E2B866]">{student.name}</span>!
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm text-slate-300">
              {student.selectedCareer ? (
                <>
                  <span>Active Career Track:</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#D4A853]/15 border border-[#D4A853]/40 text-[#E2B866] font-bold text-xs">
                    <Compass className="w-3.5 h-3.5" />
                    {student.selectedCareer.name}
                  </span>
                  <span className="text-xs text-slate-400">({student.selectedCareer.category})</span>
                </>
              ) : (
                <span>
                  You haven&apos;t selected a career track yet. Explore careers or take the Career Finder quiz.
                </span>
              )}
            </div>
          </div>

          {/* Modern CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/assessments"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D4A853] hover:bg-[#C3963F] text-[#0B132B] font-bold text-sm shadow-[0_0_24px_rgba(212,168,83,0.3)] transition-all"
              >
                Take Skill Quiz
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/skill-analysis"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm backdrop-blur-sm transition-all"
              >
                <Target className="w-4 h-4 text-[#E2B866]" />
                View Skill Gaps
              </Link>
            </motion.div>
          </div>
        </div>

        {/* 4 Animated Stat Mini-Cards Inside Full-Width Welcome Zone */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className={`rounded-2xl bg-gradient-to-br ${stat.cardBg} text-[#0B132B] p-4 sm:p-5 shadow-md border border-white/60 flex items-start justify-between gap-3`}
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-black text-[#0B132B] mt-1 tracking-tight">
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">{stat.sub}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Primary Feature Cards (Roadmap, Resume Analyzer, Mock Interview) */}
      <motion.section variants={itemVariants} className="grid md:grid-cols-3 gap-5">
        {/* Learning Roadmap */}
        <motion.div
          whileHover={{ y: -5 }}
          transition={{ duration: 0.2 }}
          className="group relative rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm hover:shadow-xl hover:border-[#D4A853]/60 transition-all flex flex-col justify-between overflow-hidden"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <Badge variant={roadmapProgress.progressPercentage > 0 ? 'green' : 'slate'}>
                {roadmapProgress.progressPercentage}% Complete
              </Badge>
            </div>
            <h2 className="text-lg font-bold text-[#0B132B]">Learning Roadmap</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {roadmapProgress.exists
                ? `${roadmapProgress.completedTasks} of ${roadmapProgress.totalTasks} structured milestones completed.`
                : 'Generate a personalized, stage-by-stage study plan tailored to your skill gaps.'}
            </p>
          </div>

          <div className="mt-5">
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-4">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${roadmapProgress.progressPercentage}%` }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-[#0B132B] to-[#D4A853]"
              />
            </div>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B4833E] group-hover:text-[#0B132B] transition-colors"
            >
              {roadmapProgress.exists ? 'Continue Roadmap' : 'Create Roadmap'}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-[#0B132B] to-[#D4A853] group-hover:w-full transition-all duration-300" />
        </motion.div>

        {/* AI Resume Analyzer */}
        <motion.div
          whileHover={{ y: -5 }}
          transition={{ duration: 0.2 }}
          className="group relative rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm hover:shadow-xl hover:border-[#D4A853]/60 transition-all flex flex-col justify-between overflow-hidden"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <Badge variant={resumeStatus.analyzed ? 'green' : 'slate'}>
                {resumeStatus.analyzed ? `Score: ${resumeStatus.score}/100` : 'Pending'}
              </Badge>
            </div>
            <h2 className="text-lg font-bold text-[#0B132B]">AI Resume Analyzer</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {resumeStatus.analyzed
                ? `Latest analyzed file: ${resumeStatus.fileName}`
                : 'Upload your PDF resume for Gemini AI feedback, missing skills, and JD matching.'}
            </p>
          </div>

          <div className="mt-6">
            <Link
              to={resumeStatus.analyzed ? `/resume-report/${resumeStatus.analysisId}` : '/resume-analyzer'}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B4833E] group-hover:text-[#0B132B] transition-colors"
            >
              {resumeStatus.analyzed ? 'View Resume Report' : 'Analyze Resume'}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-[#0B132B] to-[#D4A853] group-hover:w-full transition-all duration-300" />
        </motion.div>

        {/* AI Mock Interview */}
        <motion.div
          whileHover={{ y: -5 }}
          transition={{ duration: 0.2 }}
          className="group relative rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm hover:shadow-xl hover:border-[#D4A853]/60 transition-all flex flex-col justify-between overflow-hidden"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Mic className="w-5 h-5" />
              </div>
              <Badge variant={latestInterview ? 'amber' : 'slate'}>
                {latestInterview ? `Score: ${latestInterview.score}/100` : 'Not Taken'}
              </Badge>
            </div>
            <h2 className="text-lg font-bold text-[#0B132B]">AI Mock Interview</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {latestInterview
                ? `Latest session: ${latestInterview.roleTitle}`
                : 'Practice Technical, HR, Behavioral, and Scenario questions with AI scoring.'}
            </p>
          </div>

          <div className="mt-6">
            <Link
              to={latestInterview ? `/interview-report/${latestInterview._id}` : '/mock-interview'}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B4833E] group-hover:text-[#0B132B] transition-colors"
            >
              {latestInterview ? 'View Interview Report' : 'Start Practice'}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-[#0B132B] to-[#D4A853] group-hover:w-full transition-all duration-300" />
        </motion.div>
      </motion.section>

      {/* Bottom Row: Next Recommended Actions | Job Matches | Recent Activity */}
      <motion.section variants={itemVariants} className="grid lg:grid-cols-3 gap-6">
        {/* Next Recommended Actions */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#FAF9F6] border border-slate-200 text-[#B4833E] flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0B132B]">Next Recommended Actions</h2>
                <p className="text-[11px] text-slate-500">Personalized steps based on your profile</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {readiness.suggestions.map((s, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200/70 text-xs text-slate-700 flex items-start gap-2.5 hover:border-[#D4A853]/60 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-[#0B132B] text-[#E2B866] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{s}</span>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/progress"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#B4833E] hover:text-[#0B132B] transition-colors"
          >
            View Detailed Progress <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Job Matches */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FAF9F6] border border-slate-200 text-[#B4833E] flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0B132B]">Job Matches</h2>
                  <p className="text-[11px] text-slate-500">Curated roles aligned to your track</p>
                </div>
              </div>
            </div>

            {recommendedJobs.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No job listings available yet.</p>
            ) : (
              <div className="space-y-3">
                {recommendedJobs.slice(0, 3).map((job) => (
                  <Link
                    key={job._id}
                    to={`/jobs/${job._id}`}
                    className="block p-3.5 rounded-xl border border-slate-200/80 bg-[#FAF9F6] hover:border-[#D4A853] hover:translate-x-1 transition-all"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0B132B] truncate">{job.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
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

          <Link
            to="/jobs"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#B4833E] hover:text-[#0B132B] transition-colors"
          >
            Explore All Job Matches <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#FAF9F6] border border-slate-200 text-[#B4833E] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0B132B]">Recent Activity</h2>
                <p className="text-[11px] text-slate-500">Latest quizzes, resumes & interviews</p>
              </div>
            </div>

            {recentActivities.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center bg-[#FAF9F6] rounded-xl border border-dashed border-slate-200">
                No activity recorded yet. Start by taking a{' '}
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

          <Link
            to="/progress"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#B4833E] hover:text-[#0B132B] transition-colors"
          >
            View Full History <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.section>
    </motion.div>
  );
};

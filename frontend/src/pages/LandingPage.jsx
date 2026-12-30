import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  ClipboardCheck,
  Map,
  FileText,
  Mic,
  Briefcase,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Target,
  BarChart3,
  Layers,
  GraduationCap,
} from 'lucide-react';

const features = [
  {
    icon: Compass,
    title: 'Career Explorer & Finder',
    desc: 'Compare 10+ tech and design tracks with real skill requirements, or take the interest questionnaire for Gemini-explained career suggestions.',
    points: ['Must-have & additional skills', 'Example portfolio projects'],
    accent: 'from-blue-500 to-cyan-500',
  },
  {
    icon: ClipboardCheck,
    title: 'Skill Assessments & Quizzes',
    desc: 'Verify your actual knowledge with Beginner, Intermediate, and Advanced quizzes—including on-demand AI-generated questions.',
    points: ['Secure backend evaluation', 'Detailed answer explanations'],
    accent: 'from-indigo-500 to-blue-600',
  },
  {
    icon: Map,
    title: 'Personalized Roadmaps',
    desc: 'Get a stage-by-stage learning plan built around your skill gaps, prerequisites, and practical tasks you can track over time.',
    points: ['Verified official docs & courses', 'Project evidence tracking'],
    accent: 'from-violet-500 to-purple-600',
  },
  {
    icon: FileText,
    title: 'AI Resume Analyzer',
    desc: 'Upload your PDF resume for structured Gemini feedback, missing career skill detection, and job description match scoring.',
    points: ['Real PDF text extraction', 'Transparent JD skill matching'],
    accent: 'from-blue-600 to-violet-600',
  },
  {
    icon: Mic,
    title: 'AI Mock Interviews',
    desc: 'Practice Technical, HR, Behavioral, and Scenario-based interviews one question at a time with rubric-based AI evaluation.',
    points: ['Clarity & completeness rubric', 'Topics to revise report'],
    accent: 'from-fuchsia-500 to-violet-600',
  },
  {
    icon: Briefcase,
    title: 'Job Matching & Tracker',
    desc: 'Discover curated opportunities matched to your assessed skills and track every application from Interested to Selected.',
    points: ['Skill match & gap breakdown', 'Full application status history'],
    accent: 'from-emerald-500 to-teal-600',
  },
];

const careerTracks = [
  'MERN Stack Development',
  'Software Development',
  'Web Development',
  'Data Analytics',
  'Data Science',
  'AI & Machine Learning',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX Design',
  'DevOps Engineering',
];

const workflowSteps = [
  {
    step: '01',
    title: 'Explore & Choose',
    desc: 'Browse career tracks or complete the Career Finder questionnaire to pick your target role.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Assess & Spot Gaps',
    desc: 'Take skill quizzes so the platform measures your mastery and highlights weak or missing skills.',
    icon: Target,
  },
  {
    step: '03',
    title: 'Learn & Build',
    desc: 'Follow your personalized roadmap, study curated official resources, and complete practical tasks.',
    icon: Layers,
  },
  {
    step: '04',
    title: 'Prepare & Apply',
    desc: 'Refine your PDF resume, practice AI mock interviews, and track matched job applications.',
    icon: BarChart3,
  },
];

const readinessWeights = [
  { label: 'Technical Skill Mastery', weight: 40, color: 'bg-blue-600' },
  { label: 'Practical Projects', weight: 20, color: 'bg-indigo-600' },
  { label: 'Resume Quality', weight: 15, color: 'bg-violet-600' },
  { label: 'Mock Interview Performance', weight: 15, color: 'bg-purple-600' },
  { label: 'Learning Roadmap Completion', weight: 10, color: 'bg-cyan-600' },
];

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Sticky Glassmorphic Navbar */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo.jpg"
              alt="Career 360 AI Logo"
              className="w-10 h-10 rounded-xl object-cover bg-white border border-slate-200 shadow-sm"
            />
            <div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900 block leading-none">
                Career 360 AI
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-600">
                Job Readiness Platform
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">
              How It Works
            </a>
            <a href="#tracks" className="hover:text-blue-600 transition-colors">
              Career Tracks
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/admin/login"
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 hidden sm:inline px-2 py-1"
            >
              Admin Portal
            </Link>
            <Link to="/login" className="btn-secondary py-2 px-3.5 text-xs sm:text-sm">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary py-2 px-4 text-xs sm:text-sm">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-6 lg:px-8">
        {/* Decorative Gradient Blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-400/15 blur-3xl" />
        <div className="pointer-events-none absolute top-16 -right-24 w-96 h-96 rounded-full bg-violet-400/15 blur-3xl" />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center relative">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-200/80 shadow-sm text-blue-700 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5 text-violet-600" />
              Built for Students, Graduates & Freshers
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Bridge the Gap From{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Campus to Career
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Stop guessing what employers expect. Explore curated career tracks, verify your technical
              skills with backend-graded quizzes, close skill gaps with a personalized roadmap, analyze
              your PDF resume, and practice AI mock interviews—all in one workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link to="/register" className="btn-primary px-6 py-3.5 text-sm sm:text-base shadow-md shadow-blue-600/20">
                Start Free Student Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/explore-careers" className="btn-secondary px-6 py-3.5 text-sm sm:text-base">
                Explore Career Tracks
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Transparent Readiness Formula
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Gemini AI Coaching
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" /> Real Database Tracking
              </span>
            </div>
          </div>

          {/* Right Hero Visual Showcase */}
          <div className="lg:col-span-5">
            <div className="relative">
              <div className="card-surface p-6 sm:p-7 shadow-xl shadow-slate-900/5 border-slate-200/90 bg-white/95 backdrop-blur">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <img
                      src="/logo.jpg"
                      alt="Career 360 AI"
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-200 bg-white p-0.5 shadow-sm"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Career Readiness Model</p>
                      <p className="text-xs text-slate-500">Transparent 100-point scoring weights</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                    0–100 Scale
                  </span>
                </div>

                <div className="space-y-3.5 mt-5">
                  {readinessWeights.map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>{item.label}</span>
                        <span className="text-slate-900">{item.weight}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${item.weight * 2.2}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50">
                    <p className="text-lg font-extrabold text-blue-600">10+</p>
                    <p className="text-[11px] font-medium text-slate-500">Career Tracks</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50">
                    <p className="text-lg font-extrabold text-violet-600">4</p>
                    <p className="text-[11px] font-medium text-slate-500">Quiz Formats</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50">
                    <p className="text-lg font-extrabold text-emerald-600">PDF</p>
                    <p className="text-[11px] font-medium text-slate-500">Resume + Export</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Career Tracks Strip */}
      <section id="tracks" className="py-10 bg-white border-y border-slate-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Explore Structured Career Tracks & Skill Maps
            </p>
            <Link to="/explore-careers" className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1">
              View all tracks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {careerTracks.map((track) => (
              <Link
                key={track}
                to="/explore-careers"
                className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-colors"
              >
                {track}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Complete Career Toolkit
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
            Everything You Need to Become Job-Ready
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3">
            Every module works together—your quiz scores update your skill gaps, which shape your
            roadmap and feed directly into your Readiness Score.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="card-surface p-6 hover:-translate-y-1 hover:shadow-lg hover:border-blue-200/80 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.accent} text-white flex items-center justify-center mb-5 shadow-sm`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
                </div>

                <ul className="mt-5 pt-4 border-t border-slate-100 space-y-1.5">
                  {f.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white border-y border-slate-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
              Guided Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Four Steps From Exploration to Offers
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 relative">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-blue-600/25">{s.step}</span>
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-blue-600 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-8 sm:p-12 text-white shadow-xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-4">
                <GraduationCap className="w-4 h-4" /> Ready to Start?
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Build Real Skills, Verify Your Progress, and Apply With Confidence
              </h2>
              <p className="text-sm sm:text-base text-blue-100 mt-3">
                Create your free student account in seconds and start your personalized career readiness journey.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition text-center shadow-sm"
              >
                Create Student Account
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 rounded-xl bg-white/15 text-white border border-white/25 font-semibold text-sm hover:bg-white/25 transition text-center"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="Career 360 AI" className="w-7 h-7 rounded-lg object-cover border border-slate-200" />
            <span className="font-semibold text-slate-800">Career 360 AI</span>
            <span>• AI-Powered Career Guidance & Job Readiness Platform</span>
          </div>
          <div className="flex items-center gap-5 font-medium">
            <Link to="/explore-careers" className="hover:text-blue-600">Careers</Link>
            <Link to="/login" className="hover:text-blue-600">Student Login</Link>
            <Link to="/register" className="hover:text-blue-600">Register</Link>
            <Link to="/admin/login" className="hover:text-blue-600">Admin Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

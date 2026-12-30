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
  CheckCircle2,
  ShieldCheck,
  Target,
  BarChart3,
  Layers,
  Award,
} from 'lucide-react';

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
    title: 'Explore & Select a Track',
    desc: 'Browse 10+ career paths or complete the Career Finder questionnaire for tailored explanations.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Verify Your Skill Level',
    desc: 'Take backend-graded quizzes across Beginner to Advanced levels to uncover exact skill gaps.',
    icon: Target,
  },
  {
    step: '03',
    title: 'Follow Your Roadmap',
    desc: 'Work through structured stages, curated official docs, and practical portfolio tasks.',
    icon: Layers,
  },
  {
    step: '04',
    title: 'Refine, Practice & Apply',
    desc: 'Analyze your PDF resume, practice AI mock interviews, and track matched job applications.',
    icon: BarChart3,
  },
];

const readinessWeights = [
  { label: 'Technical Skill Mastery', weight: 40 },
  { label: 'Practical Projects', weight: 20 },
  { label: 'Resume Quality', weight: 15 },
  { label: 'Mock Interview Performance', weight: 15 },
  { label: 'Learning Roadmap Completion', weight: 10 },
];

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-[#D4A853]/25 selection:text-[#0B132B]">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/logo.jpg"
              alt="Career 360 AI Logo"
              className="w-10 h-10 rounded-xl object-cover bg-white border border-slate-200 shadow-sm"
            />
            <div className="leading-none">
              <span className="font-extrabold text-lg tracking-tight text-[#0B132B]">
                CAREER <span className="text-[#B4833E]">360</span> AI
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mt-0.5">
                Career & Job Readiness
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#capabilities" className="hover:text-[#0B132B] transition-colors">
              Platform
            </a>
            <a href="#workflow" className="hover:text-[#0B132B] transition-colors">
              How It Works
            </a>
            <a href="#tracks" className="hover:text-[#0B132B] transition-colors">
              Career Tracks
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/admin/login"
              className="text-xs font-semibold text-slate-500 hover:text-[#0B132B] hidden sm:inline px-2 py-1"
            >
              Admin Portal
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-[#0B132B] hover:bg-slate-50 transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-xl bg-[#0B132B] text-white text-xs sm:text-sm font-semibold hover:bg-[#162142] transition shadow-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Deep Midnight Navy Hero */}
      <section className="relative bg-[#0B132B] text-white overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 20%, #D4A853 0%, transparent 42%), radial-gradient(circle at 85% 75%, #1E3A8A 0%, transparent 45%)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D4A853]/40 text-[#E6C27A] text-xs font-semibold mb-6">
              <Award className="w-3.5 h-3.5" />
              Built for Engineering Students, Graduates & Freshers
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Your Complete Path From{' '}
              <span className="text-[#E2B866]">Learning to Hired</span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Explore structured career tracks, benchmark your skills with backend-graded quizzes,
              close knowledge gaps with a personalized roadmap, analyze your PDF resume, and
              practice AI mock interviews in one unified platform.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D4A853] hover:bg-[#C3963F] text-[#0B132B] font-bold text-sm sm:text-base transition shadow-lg shadow-black/20"
              >
                Create Free Student Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/explore-careers"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm sm:text-base transition"
              >
                Explore 10+ Careers
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#D4A853]" /> Transparent Readiness Score
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#D4A853]" /> Gemini AI Evaluation
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4A853]" /> Real Database Tracking
              </span>
            </div>
          </div>

          {/* Right Column: Brand Card + Readiness Breakdown */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white text-slate-900 p-6 sm:p-7 shadow-2xl border border-[#D4A853]/30">
              <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
                <img
                  src="/logo.jpg"
                  alt="Career 360 AI Emblem"
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-white p-1 shrink-0"
                />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B4833E]">
                    Transparent Scoring
                  </span>
                  <h2 className="text-lg font-extrabold text-[#0B132B]">
                    Readiness Score Formula
                  </h2>
                  <p className="text-xs text-slate-500">Computed from your verified activity</p>
                </div>
              </div>

              <div className="space-y-3.5 mt-5">
                {readinessWeights.map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                      <span>{item.label}</span>
                      <span className="text-[#0B132B] font-bold">{item.weight}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0B132B] to-[#B4833E]"
                        style={{ width: `${item.weight * 2.2}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
                <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                  <p className="text-lg font-extrabold text-[#0B132B]">10+</p>
                  <p className="text-[11px] font-medium text-slate-500">Career Tracks</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                  <p className="text-lg font-extrabold text-[#B4833E]">38+</p>
                  <p className="text-[11px] font-medium text-slate-500">Mapped Skills</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
                  <p className="text-lg font-extrabold text-[#0B132B]">PDF</p>
                  <p className="text-[11px] font-medium text-slate-500">Resume + Report</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Career Tracks Directory */}
      <section id="tracks" className="py-10 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Seeded Career Tracks & Skill Maps
            </p>
            <Link
              to="/explore-careers"
              className="text-xs font-bold text-[#B4833E] hover:text-[#0B132B] inline-flex items-center gap-1 transition-colors"
            >
              Browse Career Explorer <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {careerTracks.map((track) => (
              <Link
                key={track}
                to="/explore-careers"
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#0B132B] border border-slate-200 hover:border-[#0B132B] text-xs font-semibold text-slate-700 hover:text-white transition-colors"
              >
                {track}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Capabilities Grid */}
      <section id="capabilities" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B4833E]">
            Integrated Modules
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] mt-2">
            Built Around Real Preparation, Not Guesswork
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3">
            Every assessment, roadmap task, resume check, and mock interview feeds directly into your
            student profile.
          </p>
        </div>

        <div className="grid md:grid-cols-6 gap-6">
          {/* Wide Card 1 */}
          <div className="md:col-span-3 rounded-2xl bg-white border border-slate-200 p-7 shadow-sm hover:border-[#B4833E]/60 transition">
            <div className="w-11 h-11 rounded-xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center mb-5">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#0B132B]">Career Explorer & AI Finder</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Compare required technical skills, tools, soft skills, and portfolio project ideas
              across 10+ careers—or take the interest questionnaire for Gemini-explained options.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-slate-200">Must-Have vs Additional Skills</span>
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-slate-200">Example Projects</span>
            </div>
          </div>

          {/* Wide Card 2 */}
          <div className="md:col-span-3 rounded-2xl bg-white border border-slate-200 p-7 shadow-sm hover:border-[#B4833E]/60 transition">
            <div className="w-11 h-11 rounded-xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center mb-5">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#0B132B]">Skill Assessments & Gap Analysis</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Take Beginner, Intermediate, and Advanced quizzes—curated or AI-generated—with
              backend-verified scoring, answer explanations, and automatic skill gap tracking.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-slate-200">MCQ, Multi-Select & Scenario</span>
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-slate-200">Retake & Highest Score</span>
            </div>
          </div>

          {/* 4 Standard Cards */}
          {[
            {
              icon: Map,
              title: 'Personalized Roadmaps',
              desc: 'Stage-by-stage study plans prioritized around your missing skills with verified official docs.',
            },
            {
              icon: FileText,
              title: 'AI Resume Analyzer',
              desc: 'Upload your PDF resume for real text extraction, missing skill alerts, and job description matching.',
            },
            {
              icon: Mic,
              title: 'AI Mock Interviews',
              desc: 'Practice Technical, HR, Behavioral, and Scenario questions with rubric-based feedback.',
            },
            {
              icon: Briefcase,
              title: 'Job Matches & Tracker',
              desc: 'See jobs ranked by skill overlap and track applications from Interested to Selected.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="md:col-span-3 lg:col-span-3 xl:col-span-3 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:border-[#B4833E]/60 transition flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FAF9F6] border border-slate-200 text-[#0B132B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0B132B]">{card.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Step Workflow */}
      <section id="workflow" className="py-20 bg-white border-y border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B4833E]">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] mt-2">
              A Clear Four-Step Preparation Loop
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B132B] text-[#E2B866] text-xs font-extrabold">
                      STEP {s.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#B4833E]" />
                  </div>
                  <h3 className="text-base font-bold text-[#0B132B]">{s.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-[#0B132B] text-white p-8 sm:p-12 border border-[#D4A853]/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left max-w-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E2B866]">
              Start Today
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
              Turn Career Uncertainty Into a Measurable Plan
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2.5">
              Register as a student to track your skills, roadmaps, resume score, and job applications.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-xl bg-[#D4A853] hover:bg-[#C3963F] text-[#0B132B] font-bold text-sm transition text-center"
            >
              Create Student Account
            </Link>
            <Link
              to="/login"
              className="px-6 py-3.5 rounded-xl border border-white/25 hover:bg-white/10 text-white font-semibold text-sm transition text-center"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="Career 360 AI" className="w-7 h-7 rounded-lg object-cover border border-slate-200" />
            <span className="font-bold text-[#0B132B]">
              CAREER <span className="text-[#B4833E]">360</span> AI
            </span>
            <span>• Career Guidance & Job Readiness Platform</span>
          </div>
          <div className="flex items-center gap-5 font-semibold text-slate-600">
            <Link to="/explore-careers" className="hover:text-[#0B132B]">Careers</Link>
            <Link to="/login" className="hover:text-[#0B132B]">Student Login</Link>
            <Link to="/register" className="hover:text-[#0B132B]">Register</Link>
            <Link to="/admin/login" className="hover:text-[#0B132B]">Admin Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

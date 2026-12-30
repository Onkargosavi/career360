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

const capabilities = [
  {
    icon: Compass,
    title: 'Career Explorer & Finder',
    desc: 'Compare required technical skills, tools, and portfolio projects across 10+ careers or take the interest quiz.',
  },
  {
    icon: ClipboardCheck,
    title: 'Skill Assessments',
    desc: 'Take Beginner to Advanced quizzes—curated or AI-generated—with secure backend evaluation.',
  },
  {
    icon: Map,
    title: 'Personalized Roadmaps',
    desc: 'Follow stage-by-stage study plans built around your skill gaps and verified official documentation.',
  },
  {
    icon: FileText,
    title: 'AI Resume Analyzer',
    desc: 'Upload your PDF resume for real text extraction, missing skill alerts, and job description matching.',
  },
  {
    icon: Mic,
    title: 'AI Mock Interviews',
    desc: 'Practice Technical, HR, Behavioral, and Scenario interviews with rubric-based Gemini evaluation.',
  },
  {
    icon: Briefcase,
    title: 'Job Matches & Tracker',
    desc: 'Discover opportunities ranked by your verified skill overlap and track every application stage.',
  },
];

const workflowSteps = [
  {
    step: '01',
    title: 'Explore & Select',
    desc: 'Choose a career track aligned with your goals and education.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Assess & Spot Gaps',
    desc: 'Verify your real skill level with backend-graded quizzes.',
    icon: Target,
  },
  {
    step: '03',
    title: 'Build & Follow Roadmap',
    desc: 'Complete prioritized study stages and hands-on tasks.',
    icon: Layers,
  },
  {
    step: '04',
    title: 'Interview & Apply',
    desc: 'Polish your resume, practice mock interviews, and apply.',
    icon: BarChart3,
  },
];

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-[#D4A853]/25 selection:text-[#0B132B] overflow-x-hidden">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/logo.jpg"
              alt="Career 360 AI Logo"
              className="w-10 h-10 rounded-xl object-cover bg-white border border-slate-200 shadow-sm group-hover:scale-105 transition-transform"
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

      {/* Deep Midnight Navy Hero with Animated 360° Career Orbit */}
      <section className="relative bg-[#0B132B] text-white overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 25%, #D4A853 0%, transparent 40%), radial-gradient(circle at 82% 65%, #1D4ED8 0%, transparent 45%)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 text-center lg:text-left animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D4A853]/40 text-[#E6C27A] text-xs font-semibold mb-6">
              <Award className="w-3.5 h-3.5" />
              Built for Students, Graduates & Freshers
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Your Complete Path From{' '}
              <span className="text-[#E2B866]">Learning to Hired</span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Explore 10+ career tracks, verify your knowledge with backend-graded quizzes, follow a
              personalized learning roadmap, analyze your PDF resume, and practice AI mock interviews.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D4A853] hover:bg-[#C3963F] text-[#0B132B] font-bold text-sm sm:text-base transition-all hover:scale-[1.02] shadow-lg shadow-black/25"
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
                <CheckCircle2 className="w-4 h-4 text-[#D4A853]" /> Gemini AI Coaching
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4A853]" /> Real Database Tracking
              </span>
            </div>
          </div>

          {/* Right Animated 360° Career Orbit */}
          <div className="lg:col-span-6 flex items-center justify-center py-6">
            <div className="relative w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] flex items-center justify-center">
              {/* Outer Counter-Rotating Dashed Ring */}
              <div className="absolute inset-0 rounded-full border border-dashed border-[#D4A853]/40 animate-spin-reverse-slow" />

              {/* Inner Rotating Ring with Gold Nodes */}
              <div className="absolute inset-7 rounded-full border border-white/15 animate-spin-slow">
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#D4A853] shadow-[0_0_12px_#D4A853]" />
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#D4A853] shadow-[0_0_12px_#D4A853]" />
              </div>

              {/* Soft Golden Halo */}
              <div className="absolute w-48 h-48 rounded-full bg-[#D4A853]/15 blur-2xl" />

              {/* Center Floating Brand Emblem */}
              <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-white p-2 shadow-2xl border-2 border-[#D4A853]/60 animate-float flex items-center justify-center">
                <img
                  src="/logo.jpg"
                  alt="Career 360 AI"
                  className="w-full h-full object-contain rounded-2xl"
                />
              </div>

              {/* Floating Orbital Badges */}
              <div className="absolute -top-2 left-2 sm:left-4 z-20 px-3.5 py-2 rounded-xl bg-white text-[#0B132B] shadow-xl border border-[#D4A853]/40 flex items-center gap-2 animate-float">
                <ClipboardCheck className="w-4 h-4 text-[#B4833E]" />
                <span className="text-xs font-bold">Skill Quizzes</span>
              </div>

              <div className="absolute top-12 -right-3 sm:-right-6 z-20 px-3.5 py-2 rounded-xl bg-white text-[#0B132B] shadow-xl border border-[#D4A853]/40 flex items-center gap-2 animate-float-delayed">
                <FileText className="w-4 h-4 text-[#B4833E]" />
                <span className="text-xs font-bold">AI Resume Check</span>
              </div>

              <div className="absolute bottom-12 -left-4 sm:-left-6 z-20 px-3.5 py-2 rounded-xl bg-white text-[#0B132B] shadow-xl border border-[#D4A853]/40 flex items-center gap-2 animate-float-delayed">
                <Map className="w-4 h-4 text-[#B4833E]" />
                <span className="text-xs font-bold">Smart Roadmap</span>
              </div>

              <div className="absolute -bottom-2 right-2 sm:right-6 z-20 px-3.5 py-2 rounded-xl bg-white text-[#0B132B] shadow-xl border border-[#D4A853]/40 flex items-center gap-2 animate-float">
                <Mic className="w-4 h-4 text-[#B4833E]" />
                <span className="text-xs font-bold">Mock Interviews</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth Infinite Career Tracks Marquee */}
      <section id="tracks" className="py-6 bg-white border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-3 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Explore Career Tracks
          </span>
          <Link
            to="/explore-careers"
            className="text-xs font-bold text-[#B4833E] hover:text-[#0B132B] inline-flex items-center gap-1 transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="relative flex overflow-hidden">
          <div className="animate-marquee gap-3 py-1">
            {[...careerTracks, ...careerTracks].map((track, i) => (
              <Link
                key={`${track}-${i}`}
                to="/explore-careers"
                className="shrink-0 px-4 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#0B132B] border border-slate-200 hover:border-[#0B132B] text-xs font-semibold text-slate-700 hover:text-[#E2B866] transition-colors"
              >
                {track}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Hover-Animated Capabilities Grid */}
      <section id="capabilities" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B4833E]">
            360° Readiness Ecosystem
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] mt-2">
            Everything Connected in One Platform
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3">
            Every quiz, roadmap milestone, resume scan, and mock interview updates your real Career
            Readiness Score.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group relative rounded-2xl bg-white border border-slate-200 p-7 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-[#D4A853]/60 transition-all duration-300 overflow-hidden"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-[#E2B866] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0B132B]">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-[#0B132B] to-[#D4A853] group-hover:w-full transition-all duration-300" />
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Step Animated Journey */}
      <section id="workflow" className="py-20 bg-white border-y border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B4833E]">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] mt-2">
              Four Steps From Exploration to Offers
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="group p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200 hover:bg-[#0B132B] hover:border-[#0B132B] transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B132B] group-hover:bg-[#D4A853] text-[#E2B866] group-hover:text-[#0B132B] text-xs font-extrabold transition-colors">
                      STEP {s.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#B4833E] group-hover:text-[#E2B866] transition-colors" />
                  </div>
                  <h3 className="text-base font-bold text-[#0B132B] group-hover:text-white transition-colors">
                    {s.title}
                  </h3>
                  <p className="text-sm text-slate-600 group-hover:text-slate-300 mt-2 leading-relaxed transition-colors">
                    {s.desc}
                  </p>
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
              Create your free student account to track your skills, roadmaps, resume score, and job applications.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-xl bg-[#D4A853] hover:bg-[#C3963F] text-[#0B132B] font-bold text-sm transition-all hover:scale-[1.02] text-center"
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

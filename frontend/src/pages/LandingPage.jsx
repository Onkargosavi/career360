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
} from 'lucide-react';

const features = [
  { icon: Compass, title: 'Career Explorer & Finder', desc: 'Explore 10+ tech & design tracks with real skill mappings and AI-assisted recommendations.' },
  { icon: ClipboardCheck, title: 'Skill Assessments & Quizzes', desc: 'Take beginner-to-advanced quizzes evaluated securely on the backend to verify your knowledge.' },
  { icon: Map, title: 'Personalized Roadmaps', desc: 'Structured, prerequisite-aware learning stages with practical tasks and progress tracking.' },
  { icon: FileText, title: 'AI Resume Analyzer', desc: 'Upload your PDF resume for Gemini-powered feedback and transparent job description matching.' },
  { icon: Mic, title: 'AI Mock Interviews', desc: 'Practice technical, HR, behavioral, and scenario-based interviews with instant rubric feedback.' },
  { icon: Briefcase, title: 'Job Matching & Tracker', desc: 'Discover roles matched to your verified skills and track every application stage.' },
];

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Career 360 AI Logo"
              className="w-10 h-10 rounded-xl object-cover bg-white border border-slate-200 shadow-sm"
            />
            <span className="font-bold text-lg tracking-tight">Career 360 AI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/admin/login" className="text-xs font-medium text-slate-500 hover:text-slate-800 hidden sm:inline">
              Admin Portal
            </Link>
            <Link to="/login" className="btn-secondary py-2">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary py-2">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <img
            src="/logo.jpg"
            alt="Career 360 AI — AI-Powered Career Guidance and Job Readiness Platform"
            className="w-40 sm:w-48 h-auto mx-auto mb-6 rounded-2xl shadow-md border border-slate-200/80 bg-white p-1.5"
          />
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Career Guidance & Job Readiness Platform
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Bridge the Gap From{' '}
            <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              Campus to Career
            </span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
            Explore careers, assess your real technical skills, follow a personalized learning roadmap,
            analyze your PDF resume, practice mock interviews, and track your job readiness score.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register" className="btn-primary px-6 py-3 text-base">
              Start Free Student Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/careers" className="btn-secondary px-6 py-3 text-base">
              Explore Careers
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Transparent Readiness Score
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Verified Official Resources
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> Secure Backend Evaluation
            </span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-surface p-6 hover:shadow-md transition-shadow">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 text-blue-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

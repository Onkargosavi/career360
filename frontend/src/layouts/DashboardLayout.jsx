import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  Target,
  ClipboardCheck,
  Map,
  BookOpen,
  FileText,
  Mic,
  Briefcase,
  FolderCheck,
  BarChart3,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  Users,
  Database,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const studentNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/careers', label: 'Career Explorer', icon: Compass },
  { to: '/career-questionnaire', label: 'Career Finder', icon: Sparkles },
  { to: '/skill-analysis', label: 'Skill Gap Analysis', icon: Target },
  { to: '/assessments', label: 'Skill Assessments', icon: ClipboardCheck },
  { to: '/roadmap', label: 'Learning Roadmap', icon: Map },
  { to: '/resources', label: 'Resources', icon: BookOpen },
  { to: '/resume-analyzer', label: 'Resume Analyzer', icon: FileText },
  { to: '/mock-interview', label: 'Mock Interview', icon: Mic },
  { to: '/jobs', label: 'Job Matches', icon: Briefcase },
  { to: '/applications', label: 'Applications', icon: FolderCheck },
  { to: '/progress', label: 'Progress Reports', icon: BarChart3 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
];

const adminNav = [
  { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Students', icon: Users },
  { to: '/admin/careers', label: 'Careers', icon: Compass },
  { to: '/admin/skills', label: 'Skills & Mapping', icon: Database },
  { to: '/admin/quizzes', label: 'Quizzes', icon: ClipboardCheck },
  { to: '/admin/resources', label: 'Resources', icon: BookOpen },
  { to: '/admin/jobs', label: 'Jobs', icon: Briefcase },
  { to: '/admin/interview-questions', label: 'Interview Bank', icon: HelpCircle },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export const DashboardLayout = ({ isAdmin = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAdmin && user) {
      api
        .get('/notifications')
        .then(({ data }) => setUnreadCount(data.unreadCount || 0))
        .catch(() => {});
    }
  }, [isAdmin, user]);

  const navItems = isAdmin ? adminNav : studentNav;

  const handleLogout = () => {
    logout();
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90 shadow-sm">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
        <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-3 group">
          <img
            src="/logo.jpg"
            alt="Career 360 AI Logo"
            className="w-10 h-10 rounded-xl object-cover bg-white border border-slate-200 shadow-sm group-hover:scale-105 transition-transform"
          />
          <div>
            <span className="font-extrabold text-[#0B132B] tracking-tight text-base block leading-none">
              CAREER <span className="text-[#B4833E]">360</span> AI
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mt-1 block">
              {isAdmin ? 'Admin Console' : 'Job Readiness'}
            </span>
          </div>
        </Link>
        {isMobile && (
          <button
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-colors duration-200 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 hover:text-[#0B132B] hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={isMobile ? 'activeNavMobile' : 'activeNavDesktop'}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0B132B] to-[#162447] shadow-md shadow-[#0B132B]/15"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-[#E2B866]' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.to === '/notifications' && unreadCount > 0 && (
                    <span
                      className={`relative z-10 px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        isActive
                          ? 'bg-[#D4A853] text-[#0B132B]'
                          : 'bg-[#0B132B] text-[#E2B866]'
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Profile & Sign Out */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        <Link
          to={isAdmin ? '/admin' : '/profile'}
          className="flex items-center gap-2.5 px-3 py-2.5 mb-2 rounded-xl bg-white border border-slate-200/80 hover:border-[#D4A853]/60 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-[#0B132B] text-[#E2B866] text-xs font-bold flex items-center justify-center shrink-0">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0B132B] truncate">{user?.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Animated Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#0B132B]/50 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative w-64 max-w-xs h-full z-10"
            >
              <SidebarContent isMobile />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Premium Top Navbar */}
        <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2.5">
              {isAdmin ? (
                <span className="px-3 py-1 rounded-full bg-[#0B132B] text-[#E2B866] text-xs font-bold">
                  Platform Administration
                </span>
              ) : user?.selectedCareer?.name ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-slate-200 text-xs">
                  <span className="w-2 h-2 rounded-full bg-[#D4A853]" />
                  <span className="text-slate-500 font-medium">Target Career:</span>
                  <span className="font-bold text-[#0B132B]">{user.selectedCareer.name}</span>
                </div>
              ) : (
                <span className="text-sm font-semibold text-[#0B132B]">
                  Welcome to Career 360 AI
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isAdmin && (
              <Link
                to="/notifications"
                className="relative p-2.5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 text-slate-600 hover:text-[#0B132B] hover:border-[#D4A853]/60 transition-all"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4A853] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#B4833E]" />
                  </span>
                )}
              </Link>
            )}
            <Link
              to={isAdmin ? '/admin' : '/profile'}
              className="flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-xl bg-[#FAF9F6] border border-slate-200/80 hover:border-[#D4A853]/70 hover:shadow-xs transition-all"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0B132B] to-[#1D3557] text-[#E2B866] text-xs font-bold flex items-center justify-center">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="text-xs font-bold text-[#0B132B] hidden sm:inline">{user?.name}</span>
            </Link>
          </div>
        </header>

        {/* Smooth Page Transition Container */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

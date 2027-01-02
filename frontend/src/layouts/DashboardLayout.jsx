import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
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
  Shield,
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

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
        <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2.5">
          <img
            src="/logo.jpg"
            alt="Career 360 AI Logo"
            className="w-10 h-10 rounded-xl object-cover bg-white border border-slate-200 shadow-sm shrink-0"
          />
          <div>
            <span className="font-extrabold text-slate-900 tracking-tight text-base block leading-none">
              CAREER <span className="text-[#B4833E]">360</span> AI
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5 block">
              {isAdmin ? 'Admin Console' : 'Job Readiness'}
            </span>
          </div>
        </Link>
        <button className="lg:hidden text-slate-500" onClick={() => setSidebarOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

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
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#0B132B] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-[#FAF9F6] hover:text-[#0B132B]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E2B866]' : ''}`} />
                    {item.label}
                  </span>
                  {item.to === '/notifications' && unreadCount > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#D4A853] text-[#0B132B]">
                      {unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100">
        <div className="px-3 py-2 mb-2 rounded-xl bg-[#FAF9F6] border border-slate-200/70">
          <p className="text-xs font-semibold text-[#0B132B] truncate">{user?.name}</p>
          <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-xs h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-[#0B132B]">
                {isAdmin
                  ? 'Platform Administration'
                  : user?.selectedCareer?.name
                  ? `Target Career: ${user.selectedCareer.name}`
                  : 'Welcome to Career 360 AI'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isAdmin && (
              <Link
                to="/notifications"
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D4A853]" />
                )}
              </Link>
            )}
            <Link
              to={isAdmin ? '/admin' : '/profile'}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-slate-200 hover:border-[#D4A853]/60 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0B132B] text-[#E2B866] text-xs font-bold flex items-center justify-center">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="text-xs font-semibold text-[#0B132B] hidden sm:inline">{user?.name}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

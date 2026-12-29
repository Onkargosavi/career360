import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { ProfilePage } from './pages/ProfilePage';
import { CareerExplorerPage } from './pages/CareerExplorerPage';
import { CareerDetailsPage } from './pages/CareerDetailsPage';
import { CareerQuestionnairePage } from './pages/CareerQuestionnairePage';
import { SkillAnalysisPage } from './pages/SkillAnalysisPage';
import { SkillAssessmentPage } from './pages/SkillAssessmentPage';
import { QuizInterfacePage } from './pages/QuizInterfacePage';
import { QuizResultsPage } from './pages/QuizResultsPage';
import { LearningRoadmapPage } from './pages/LearningRoadmapPage';
import { LearningResourcesPage } from './pages/LearningResourcesPage';
import { ResumeAnalyzerPage } from './pages/ResumeAnalyzerPage';
import { ResumeReportPage } from './pages/ResumeReportPage';
import { MockInterviewPage } from './pages/MockInterviewPage';
import { InterviewReportPage } from './pages/InterviewReportPage';
import { JobRecommendationsPage } from './pages/JobRecommendationsPage';
import { JobDetailsPage } from './pages/JobDetailsPage';
import { ApplicationTrackerPage } from './pages/ApplicationTrackerPage';
import { ProgressReportsPage } from './pages/ProgressReportsPage';
import { NotificationsPage } from './pages/NotificationsPage';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminCareersPage } from './pages/admin/AdminCareersPage';
import { AdminSkillsPage } from './pages/admin/AdminSkillsPage';
import { AdminQuizzesPage } from './pages/admin/AdminQuizzesPage';
import { AdminResourcesPage } from './pages/admin/AdminResourcesPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminInterviewBankPage } from './pages/admin/AdminInterviewBankPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Publicly browsable Career Explorer or inside student layout */}
          <Route path="/explore-careers" element={<CareerExplorerPage />} />

          {/* Protected Student Routes */}
          <Route
            element={
              <ProtectedRoute requiredRole="student">
                <DashboardLayout isAdmin={false} />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<StudentDashboard />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/careers" element={<CareerExplorerPage />} />
            <Route path="/careers/:idOrSlug" element={<CareerDetailsPage />} />
            <Route path="/career-questionnaire" element={<CareerQuestionnairePage />} />
            <Route path="/skill-analysis" element={<SkillAnalysisPage />} />
            <Route path="/assessments" element={<SkillAssessmentPage />} />
            <Route path="/quiz/:id" element={<QuizInterfacePage />} />
            <Route path="/quiz-results/:attemptId" element={<QuizResultsPage />} />
            <Route path="/roadmap" element={<LearningRoadmapPage />} />
            <Route path="/resources" element={<LearningResourcesPage />} />
            <Route path="/resume-analyzer" element={<ResumeAnalyzerPage />} />
            <Route path="/resume-report/:id" element={<ResumeReportPage />} />
            <Route path="/mock-interview" element={<MockInterviewPage />} />
            <Route path="/interview-report/:id" element={<InterviewReportPage />} />
            <Route path="/jobs" element={<JobRecommendationsPage />} />
            <Route path="/jobs/:id" element={<JobDetailsPage />} />
            <Route path="/applications" element={<ApplicationTrackerPage />} />
            <Route path="/progress" element={<ProgressReportsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>

          {/* Protected Administrator Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <DashboardLayout isAdmin={true} />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="careers" element={<AdminCareersPage />} />
            <Route path="skills" element={<AdminSkillsPage />} />
            <Route path="quizzes" element={<AdminQuizzesPage />} />
            <Route path="resources" element={<AdminResourcesPage />} />
            <Route path="jobs" element={<AdminJobsPage />} />
            <Route path="interview-questions" element={<AdminInterviewBankPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

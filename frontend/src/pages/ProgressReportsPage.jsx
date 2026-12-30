import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { Download } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, StatCard } from '../components/UI';

export const ProgressReportsPage = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/progress-report')
      .then(({ data }) => setReport(data.report))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPdf = () => {
    if (!report) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Career 360 AI - Progress Report', 14, 20);
    doc.setFontSize(11);
    doc.text(`Student: ${report.student.name} (${report.student.email})`, 14, 30);
    doc.text(`Target Career: ${report.student.selectedCareer?.name || 'Not selected'}`, 14, 37);
    doc.text(`Career Readiness Score: ${report.readiness.overallScore}/100`, 14, 44);
    doc.setFontSize(9);
    doc.text(report.readiness.disclaimer, 14, 51);

    let y = 62;
    doc.setFontSize(12);
    doc.text('Readiness Breakdown:', 14, y);
    y += 8;
    doc.setFontSize(10);
    for (const b of report.readiness.breakdown) {
      doc.text(`- ${b.category} (${b.weight}%): ${b.score}%`, 16, y);
      y += 7;
    }

    y += 6;
    doc.setFontSize(12);
    doc.text(`Quiz Attempts (${report.quizHistory.length}):`, 14, y);
    y += 8;
    doc.setFontSize(10);
    for (const q of report.quizHistory.slice(0, 10)) {
      doc.text(`- ${q.skill?.name || 'Skill'}: ${q.percentage}% (${q.proficiencyAwarded})`, 16, y);
      y += 7;
    }

    doc.save(`career360-progress-${report.student.name.replace(/\s+/g, '-').toLowerCase()}.pdf`);
  };

  if (loading) return <LoadingSpinner label="Compiling progress analytics..." />;
  if (error) return <ErrorAlert message={error} />;
  if (!report) return null;

  const quizChartData = report.quizHistory.map((q, idx) => ({
    attempt: `#${idx + 1} ${q.skill?.name || ''}`.slice(0, 14),
    score: q.percentage,
  }));

  const skillChartData = report.userSkills.map((us) => ({
    skill: (us.skill?.name || 'Skill').slice(0, 15),
    highest: us.highestQuizScore,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Progress Tracking & Reports</h1>
          <p className="text-sm text-slate-500">
            Analytics computed directly from your verified quizzes, roadmap, resume, and interviews.
          </p>
        </div>
        <button onClick={handleDownloadPdf} className="btn-primary">
          <Download className="w-4 h-4" /> Download PDF Report
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Readiness Score" value={`${report.readiness.overallScore}/100`} color="blue" />
        <StatCard title="Quizzes Taken" value={report.quizHistory.length} color="green" />
        <StatCard title="Roadmap Progress" value={`${report.roadmap?.progressPercentage || 0}%`} color="purple" />
        <StatCard title="Applications" value={report.applications.length} color="amber" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">Quiz Score Progression</h2>
          {quizChartData.length === 0 ? (
            <p className="text-sm text-slate-500 py-12 text-center">No quiz attempts recorded yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={quizChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="attempt" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">Assessed Skill Mastery (%)</h2>
          {skillChartData.length === 0 ? (
            <p className="text-sm text-slate-500 py-12 text-center">Take skill quizzes to populate your skill chart.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="skill" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="highest" name="Highest Score %" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 mb-3">Career Readiness Score Breakdown</h2>
        <p className="text-xs text-slate-500 mb-4">{report.readiness.disclaimer}</p>
        <div className="space-y-3">
          {report.readiness.breakdown.map((b) => (
            <div key={b.category}>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>{b.category} (Weight: {b.weight}%)</span>
                <span>{b.score}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: `${b.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

export const InterviewReportPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/interviews/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading interview report..." />;
  if (error) return <ErrorAlert message={error} />;
  if (!data) return null;

  const { interview, answers } = data;
  const r = interview.report || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/mock-interview" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600">
        <ArrowLeft className="w-4 h-4" /> Back to Mock Interviews
      </Link>

      <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="purple">{interview.category} • {interview.difficulty}</Badge>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">{interview.roleTitle} Interview Report</h1>
          <p className="text-sm text-slate-600 mt-1">{r.overallFeedback}</p>
          <p className="text-[11px] text-slate-400 mt-2">
            Note: AI mock interview scores are practice indicators and not a guaranteed prediction of real interview performance.
          </p>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <p className="text-xs text-slate-500">Total Score</p>
          <p className="text-4xl font-extrabold text-violet-600">{interview.totalScore}/100</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card-surface p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Missing Concepts to Revise</h2>
          <div className="flex flex-wrap gap-1.5">
            {r.missingConcepts?.length > 0
              ? r.missingConcepts.map((c, i) => <Badge key={i} variant="amber">{c}</Badge>)
              : <span className="text-xs text-slate-500">None flagged!</span>}
          </div>
        </div>
        <div className="card-surface p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Suggested Improvements</h2>
          <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
            {r.suggestedImprovements?.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Question-by-Question Breakdown</h2>
        {answers.map((a, idx) => (
          <div key={a._id} className="card-surface p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-bold text-slate-900">
                Q{idx + 1}: {a.question?.questionText}
              </p>
              <Badge variant={a.score >= 70 ? 'green' : 'amber'}>{a.score}/100</Badge>
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
              <strong>Your Answer:</strong> {a.answerText}
            </p>
            <p className="text-xs text-blue-800 bg-blue-50/70 p-3 rounded-xl">
              <strong>Feedback:</strong> {a.evaluation?.feedback}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

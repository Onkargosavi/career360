import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Sparkles, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge } from '../components/UI';

export const JobDetailsPage = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [aiExplain, setAiExplain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => setJob(data.job))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleExplainAI = async () => {
    setAiLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/jobs/${id}/explain`);
      setAiExplain(data.aiExplanation);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleRecordApplication = async (status = 'Applied') => {
    setError('');
    setSuccess('');
    try {
      await api.post('/job-applications', { jobId: job._id, status });
      setSuccess(`Recorded "${status}" in your Application Tracker.`);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading job details..." />;
  if (error && !job) return <ErrorAlert message={error} />;
  if (!job) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600">
        <ArrowLeft className="w-4 h-4" /> Back to Job Matches
      </Link>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <div className="card-surface p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <Badge variant="blue">{job.matchScore}% Skill Match</Badge>
            <h1 className="text-2xl font-bold text-slate-900 mt-2">{job.title}</h1>
            <p className="text-sm font-medium text-slate-600">
              {job.company} • {job.location} ({job.workMode}) • {job.experienceLevel}
            </p>
            {job.salaryRange && <p className="text-xs text-slate-500 mt-1">Compensation: {job.salaryRange}</p>}
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <a
              href={job.applicationUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary text-xs"
            >
              Apply Externally <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button onClick={() => handleRecordApplication('Applied')} className="btn-secondary text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Applied
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 mb-2">Role Description</h2>
          <p className="text-sm text-slate-600 whitespace-pre-line">{job.description}</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div>
            <p className="text-xs font-semibold text-emerald-700 mb-1.5">Your Matching Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {job.matchingSkills?.length > 0
                ? job.matchingSkills.map((s) => <Badge key={s} variant="green">{s}</Badge>)
                : <span className="text-xs text-slate-400">None detected yet</span>}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-700 mb-1.5">Missing Skills to Build</p>
            <div className="flex flex-wrap gap-1.5">
              {job.missingSkills?.length > 0
                ? job.missingSkills.map((s) => <Badge key={s} variant="amber">{s}</Badge>)
                : <span className="text-xs text-slate-400">All listed skills matched!</span>}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <button onClick={handleExplainAI} disabled={aiLoading} className="btn-secondary text-xs">
            <Sparkles className="w-3.5 h-3.5 text-violet-600" />
            {aiLoading ? 'Generating Explanation...' : 'Explain Match with Gemini AI'}
          </button>

          {aiExplain && (
            <div className="mt-4 p-4 rounded-xl bg-violet-50/70 border border-violet-100 space-y-2">
              <p className="text-sm text-slate-800">{aiExplain.explanation}</p>
              <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                {aiExplain.tips?.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

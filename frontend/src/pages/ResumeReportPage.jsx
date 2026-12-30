import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertTriangle, Briefcase } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

export const ResumeReportPage = () => {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [jobTitle, setJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [matching, setMatching] = useState(false);

  useEffect(() => {
    api
      .get(`/resume-analysis/${id}`)
      .then(({ data }) => setAnalysis(data.analysis))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleMatchJob = async (e) => {
    e.preventDefault();
    setMatching(true);
    setError('');
    try {
      const { data } = await api.post(`/resume-analysis/${id}/match-job`, {
        jobTitle: jobTitle || 'Target Role',
        jobDescription: jobDesc,
      });
      setAnalysis(data.analysis);
      setJobTitle('');
      setJobDesc('');
    } catch (err) {
      setError(err.message);
    } finally {
      setMatching(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading resume report..." />;
  if (error && !analysis) return <ErrorAlert message={error} />;
  if (!analysis) return null;

  const p = analysis.extractedProfile || {};

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to="/resume-analyzer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600">
        <ArrowLeft className="w-4 h-4" /> Back to Resume Analyzer
      </Link>

      <ErrorAlert message={error} />

      <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="blue">{analysis.career?.name || 'General Career Evaluation'}</Badge>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">{analysis.resume?.originalFileName}</h1>
          <p className="text-sm text-slate-600 mt-1">{analysis.careerSpecificFeedback}</p>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <p className="text-xs text-slate-500">Resume Score</p>
          <p className="text-4xl font-extrabold text-blue-600">{analysis.overallScore}/100</p>
        </div>
      </div>

      {/* Extracted Profile */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Extracted Resume Details</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500">Name & Contact</p>
            <p className="text-slate-800">{p.name || 'Not detected'} • {p.contactInfo || 'Not detected'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Education</p>
            <p className="text-slate-800">{p.education?.join(', ') || 'None detected'}</p>
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 mb-1.5">Technical Skills Found</p>
          <div className="flex flex-wrap gap-1.5">
            {p.technicalSkills?.map((s, i) => <Badge key={i} variant="blue">{s}</Badge>)}
          </div>
        </div>
        {p.projects?.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1">Projects</p>
            <ul className="text-xs text-slate-700 list-disc list-inside space-y-1">
              {p.projects.map((proj, i) => <li key={i}>{proj}</li>)}
            </ul>
          </div>
        )}
      </div>

      {/* Strengths, Weaknesses, Missing Skills */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card-surface p-6 space-y-3">
          <h2 className="text-sm font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Strengths
          </h2>
          <ul className="text-sm text-slate-600 space-y-1.5 list-disc list-inside">
            {analysis.strengths?.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
          <h3 className="text-sm font-bold text-slate-900 pt-3">Project Suggestions</h3>
          <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
            {analysis.projectSuggestions?.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>

        <div className="card-surface p-6 space-y-3">
          <h2 className="text-sm font-bold text-amber-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Weaknesses & Missing Career Skills
          </h2>
          <ul className="text-sm text-slate-600 space-y-1.5 list-disc list-inside">
            {analysis.weaknesses?.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
          {analysis.missingSkillsForCareer?.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Missing for Target Career</p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.missingSkillsForCareer.map((m, i) => <Badge key={i} variant="red">{m}</Badge>)}
              </div>
            </div>
          )}
          <h3 className="text-sm font-bold text-slate-900 pt-3">Improvement Recommendations</h3>
          <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
            {analysis.improvementRecommendations?.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      </div>

      {/* Job Description Matcher */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-blue-600" />
          Job Description Matcher
        </h2>
        <form onSubmit={handleMatchJob} className="space-y-3">
          <input
            type="text"
            placeholder="Job Title (e.g. Junior React Developer)"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            className="input-field"
          />
          <textarea
            rows={4}
            required
            placeholder="Paste the full job description here to calculate transparent skill match..."
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            className="input-field"
          />
          <button type="submit" disabled={matching} className="btn-primary">
            {matching ? 'Matching...' : 'Compare Resume with Job Description'}
          </button>
        </form>

        {analysis.jobMatchHistory?.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">Job Match Results</h3>
            {analysis.jobMatchHistory.map((m, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-900">{m.jobTitle}</p>
                  <Badge variant={m.matchPercentage >= 70 ? 'green' : 'amber'}>{m.matchPercentage}% Match</Badge>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="font-semibold text-emerald-700">Matching:</span>
                  {m.matchingSkills?.map((s) => <Badge key={s} variant="green">{s}</Badge>)}
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="font-semibold text-red-700">Missing:</span>
                  {m.missingSkills?.map((s) => <Badge key={s} variant="red">{s}</Badge>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Upload, Sparkles, FileText, Trash2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge, ConfirmDialog } from '../components/UI';

export const ResumeAnalyzerPage = () => {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [rRes, aRes] = await Promise.all([api.get('/resumes'), api.get('/resume-analysis')]);
      setResumes(rRes.data.resumes || []);
      setAnalyses(aRes.data.analyses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file first.');
      return;
    }
    setUploading(true);
    setError('');
    setSuccess('');
    try {
      const formData = new FormData();
      formData.append('resume', file);
      await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFile(null);
      setSuccess('Resume uploaded and text extracted! Click "Analyze with AI" below.');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (resumeId) => {
    setAnalyzingId(resumeId);
    setError('');
    try {
      const { data } = await api.post('/resume-analysis/analyze', { resumeId });
      navigate(`/resume-report/${data.analysis._id}`);
    } catch (err) {
      setError(err.message);
      setAnalyzingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/resumes/${deleteTarget}`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Resume Analyzer</h1>
        <p className="text-sm text-slate-500">
          Upload your PDF resume for Gemini AI analysis, missing skill detection, and job description matching.
        </p>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form onSubmit={handleUpload} className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Upload PDF Resume (Max 5MB)</h2>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="input-field"
          />
          <button type="submit" disabled={uploading} className="btn-primary shrink-0">
            <Upload className="w-4 h-4" />
            {uploading ? 'Extracting PDF...' : 'Upload Resume'}
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading resumes..." />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Uploaded Resumes ({resumes.length})</h2>
            {resumes.length === 0 ? (
              <p className="text-sm text-slate-500">No resumes uploaded yet.</p>
            ) : (
              <div className="space-y-3">
                {resumes.map((r) => (
                  <div key={r._id} className="p-4 rounded-xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{r.originalFileName}</p>
                        <p className="text-xs text-slate-500">
                          {(r.fileSize / 1024).toFixed(1)} KB • {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleAnalyze(r._id)}
                        disabled={analyzingId === r._id}
                        className="btn-primary py-1.5 px-3 text-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {analyzingId === r._id ? 'Analyzing...' : 'Analyze with AI'}
                      </button>
                      <button
                        onClick={() => setDeleteTarget(r._id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                        title="Delete resume"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Analysis History ({analyses.length})</h2>
            {analyses.length === 0 ? (
              <p className="text-sm text-slate-500">Run AI analysis on a resume to see your report here.</p>
            ) : (
              <div className="space-y-3">
                {analyses.map((a) => (
                  <Link
                    key={a._id}
                    to={`/resume-report/${a._id}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-blue-200 transition"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{a.resume?.originalFileName || 'Resume'}</p>
                      <p className="text-xs text-slate-500">
                        {a.career?.name || 'General Tech'} • {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={a.overallScore >= 75 ? 'green' : a.overallScore >= 50 ? 'amber' : 'red'}>
                        {a.overallScore}/100
                      </Badge>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Resume"
        message="This will permanently delete the uploaded PDF and its associated analysis reports."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

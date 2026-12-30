import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Search, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

export const JobRecommendationsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/jobs', { params: { search, experienceLevel } });
      setJobs(data.jobs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [experienceLevel]);

  const toggleSave = async (jobId) => {
    try {
      const { data } = await api.post(`/jobs/${jobId}/save`);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isSaved: data.saved } : j)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Job Recommendations</h1>
          <p className="text-sm text-slate-500">
            Admin-curated job listings matched against your target career, assessed skills, and resume.
          </p>
        </div>
        <Link to="/applications" className="btn-secondary">
          View Application Tracker
        </Link>
      </div>

      <ErrorAlert message={error} onRetry={loadJobs} />

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', 'Internship', 'Fresher', '0-1 Years', '1-3 Years'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setExperienceLevel(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                experienceLevel === lvl ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadJobs();
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title, company, city..."
              className="input-field pl-9 py-2"
            />
          </div>
          <button type="submit" className="btn-secondary py-2">Search</button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner label="Matching jobs to your skills..." />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <div key={job._id} className="card-surface p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                    <p className="text-sm font-medium text-slate-600">{job.company}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5" /> {job.location} • {job.workMode} • {job.experienceLevel}
                    </p>
                  </div>
                  <Badge variant={job.matchScore >= 70 ? 'green' : 'blue'}>{job.matchScore}% Match</Badge>
                </div>

                <p className="text-sm text-slate-600 mt-3 line-clamp-2">{job.description}</p>

                <div className="mt-4 space-y-1.5 text-xs">
                  {job.matchingSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1 items-center">
                      <span className="font-semibold text-emerald-700 mr-1">Matched:</span>
                      {job.matchingSkills.slice(0, 4).map((s) => <Badge key={s} variant="green">{s}</Badge>)}
                    </div>
                  )}
                  {job.missingSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1 items-center">
                      <span className="font-semibold text-amber-700 mr-1">Missing:</span>
                      {job.missingSkills.slice(0, 4).map((s) => <Badge key={s} variant="amber">{s}</Badge>)}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => toggleSave(job._id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border ${
                    job.isSaved ? 'bg-blue-50 border-blue-200 text-blue-700' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" /> {job.isSaved ? 'Saved' : 'Save Job'}
                </button>
                <Link to={`/jobs/${job._id}`} className="btn-primary py-1.5 px-3.5 text-xs">
                  View & Apply <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

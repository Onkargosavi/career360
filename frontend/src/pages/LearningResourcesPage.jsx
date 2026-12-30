import React, { useEffect, useState } from 'react';
import { ExternalLink, Bookmark, CheckCircle2, Search } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

export const LearningResourcesPage = () => {
  const [resources, setResources] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [completedIds, setCompletedIds] = useState([]);
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadResources = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/resources', { params: { difficulty, search } });
      setResources(data.resources || []);
      setSavedIds(data.savedResourceIds || []);
      setCompletedIds(data.completedResourceIds || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, [difficulty]);

  const handleToggleSave = async (id) => {
    const { data } = await api.post(`/resources/${id}/save`);
    setSavedIds(data.savedResourceIds);
  };

  const handleToggleComplete = async (id) => {
    const { data } = await api.post(`/resources/${id}/complete`);
    setCompletedIds(data.completedResourceIds);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Learning Resources</h1>
        <p className="text-sm text-slate-500">
          Curated official documentation, free courses, and practice platforms.
        </p>
      </div>

      <ErrorAlert message={error} onRetry={loadResources} />

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex gap-2">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setDifficulty(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                difficulty === lvl ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadResources();
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources..."
              className="input-field pl-9 py-2"
            />
          </div>
          <button type="submit" className="btn-secondary py-2">Search</button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading resources..." />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((r) => {
            const isSaved = savedIds.includes(r._id);
            const isDone = completedIds.includes(r._id);
            return (
              <div key={r._id} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="blue">{r.resourceType}</Badge>
                    <Badge variant="slate">{r.difficulty}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{r.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">Skill: {r.skill?.name}</p>
                  <p className="text-sm text-slate-600 mt-2">{r.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Open Resource <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleSave(r._id)}
                      className={`p-2 rounded-lg border text-xs ${
                        isSaved ? 'bg-blue-50 border-blue-200 text-blue-600' : 'border-slate-200 text-slate-500'
                      }`}
                      title="Save resource"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleComplete(r._id)}
                      className={`p-2 rounded-lg border text-xs flex items-center gap-1 ${
                        isDone ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'border-slate-200 text-slate-500'
                      }`}
                      title="Mark completed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

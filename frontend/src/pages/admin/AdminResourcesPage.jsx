import React, { useEffect, useState } from 'react';
import { Plus, Trash2, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge } from '../../components/UI';

export const AdminResourcesPage = () => {
  const [resources, setResources] = useState([]);
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    skill: '',
    url: '',
    resourceType: 'Official Documentation',
    difficulty: 'Beginner',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [rRes, sRes] = await Promise.all([api.get('/resources'), api.get('/skills')]);
      setResources(rRes.data.resources || []);
      setSkills(sRes.data.skills || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/resources', form);
      setForm({ title: '', description: '', skill: '', url: '', resourceType: 'Official Documentation', difficulty: 'Beginner' });
      setSuccess('Learning resource added.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/resources/${id}`);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Learning Resource Management</h1>
      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form onSubmit={handleCreate} className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Add Verified Resource</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input type="text" required placeholder="Resource Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
          <select required value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} className="input-field">
            <option value="">Select Skill</option>
            {skills.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <input type="url" required placeholder="https://..." value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="input-field" />
          <select value={form.resourceType} onChange={(e) => setForm({ ...form, resourceType: e.target.value })} className="input-field">
            <option>Official Documentation</option>
            <option>YouTube Tutorial</option>
            <option>Free Course</option>
            <option>Article</option>
            <option>Practice Website</option>
            <option>Coding Challenge</option>
            <option>Project Tutorial</option>
          </select>
          <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="input-field">
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <textarea rows={2} required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
        <button type="submit" className="btn-primary">
          <Plus className="w-4 h-4" /> Add Resource
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading resources..." />
      ) : (
        <div className="space-y-3">
          {resources.map((r) => (
            <div key={r._id} className="card-surface p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="blue">{r.resourceType}</Badge>
                  <Badge variant="slate">{r.skill?.name}</Badge>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">{r.title}</p>
                <a href={r.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1">
                  {r.url} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <button onClick={() => handleDelete(r._id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

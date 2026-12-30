import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge } from '../../components/UI';

export const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [careers, setCareers] = useState([]);
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    workMode: 'Hybrid',
    career: '',
    experienceLevel: 'Fresher',
    salaryRange: '',
    requiredSkills: '',
    applicationUrl: '',
    description: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [jRes, cRes] = await Promise.all([api.get('/admin/jobs'), api.get('/admin/careers')]);
      setJobs(jRes.data.jobs || []);
      setCareers(cRes.data.careers || []);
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
      await api.post('/admin/jobs', {
        ...form,
        career: form.career || null,
        requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setSuccess('Job listing created.');
      setForm({ title: '', company: '', location: '', workMode: 'Hybrid', career: '', experienceLevel: 'Fresher', salaryRange: '', requiredSkills: '', applicationUrl: '', description: '' });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/jobs/${id}`);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Job Listing Management</h1>
      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form onSubmit={handleCreate} className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Add Job Listing</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input type="text" required placeholder="Job Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
          <input type="text" required placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="input-field" />
          <input type="text" required placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" />
          <select value={form.career} onChange={(e) => setForm({ ...form, career: e.target.value })} className="input-field">
            <option value="">Target Career (optional)</option>
            {careers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })} className="input-field">
            <option>Internship</option>
            <option>Fresher</option>
            <option>0-1 Years</option>
            <option>1-3 Years</option>
            <option>3+ Years</option>
          </select>
          <input type="url" required placeholder="Application URL (https://...)" value={form.applicationUrl} onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })} className="input-field" />
        </div>
        <input type="text" placeholder="Required Skills (comma-separated)" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} className="input-field" />
        <textarea rows={2} required placeholder="Job Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
        <button type="submit" className="btn-primary">
          <Plus className="w-4 h-4" /> Publish Job
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading jobs..." />
      ) : (
        <div className="space-y-3">
          {jobs.map((j) => (
            <div key={j._id} className="card-surface p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="blue">{j.experienceLevel}</Badge>
                  <Badge variant="slate">{j.workMode}</Badge>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">{j.title} — {j.company}</p>
                <p className="text-xs text-slate-500">{j.location}</p>
              </div>
              <button onClick={() => handleDelete(j._id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

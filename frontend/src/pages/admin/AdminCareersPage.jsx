import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge, ConfirmDialog } from '../../components/UI';

export const AdminCareersPage = () => {
  const [careers, setCareers] = useState([]);
  const [form, setForm] = useState({ name: '', category: '', description: '', demandLevel: 'High', averageSalaryRange: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const loadCareers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/careers');
      setCareers(data.careers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCareers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/careers', form);
      setForm({ name: '', category: '', description: '', demandLevel: 'High', averageSalaryRange: '' });
      setSuccess('Career created successfully.');
      await loadCareers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/admin/careers/${deleteId}`);
      setDeleteId(null);
      await loadCareers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Career Management</h1>
      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form onSubmit={handleCreate} className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Add New Career</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Career Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Category (e.g. Web & Full-Stack)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input-field"
          />
          <select
            value={form.demandLevel}
            onChange={(e) => setForm({ ...form, demandLevel: e.target.value })}
            className="input-field"
          >
            <option value="Very High">Very High</option>
            <option value="High">High</option>
            <option value="Moderate">Moderate</option>
            <option value="Emerging">Emerging</option>
          </select>
          <input
            type="text"
            placeholder="Salary Range (optional)"
            value={form.averageSalaryRange}
            onChange={(e) => setForm({ ...form, averageSalaryRange: e.target.value })}
            className="input-field"
          />
        </div>
        <textarea
          rows={2}
          required
          placeholder="Career Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-field"
        />
        <button type="submit" className="btn-primary">
          <Plus className="w-4 h-4" /> Add Career
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading careers..." />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {careers.map((c) => (
            <div key={c._id} className="card-surface p-5 flex items-start justify-between gap-4">
              <div>
                <Badge variant="purple">{c.category}</Badge>
                <h3 className="text-base font-bold text-slate-900 mt-1.5">{c.name}</h3>
                <p className="text-xs text-slate-600 mt-1">{c.description}</p>
              </div>
              <button onClick={() => setDeleteId(c._id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Career"
        message="This will delete the career and its skill mappings."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};

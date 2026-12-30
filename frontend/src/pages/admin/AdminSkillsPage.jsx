import React, { useEffect, useState } from 'react';
import { Plus, Link2 } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge } from '../../components/UI';

export const AdminSkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [careers, setCareers] = useState([]);
  const [skillForm, setSkillForm] = useState({ name: '', category: 'technical', difficulty: 'Beginner', description: '' });
  const [mapForm, setMapForm] = useState({ careerId: '', skillId: '', importance: 'must_have', requiredProficiency: 'Intermediate' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([api.get('/skills'), api.get('/admin/careers')]);
      setSkills(sRes.data.skills || []);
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

  const handleCreateSkill = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/skills', skillForm);
      setSkillForm({ name: '', category: 'technical', difficulty: 'Beginner', description: '' });
      setSuccess('Skill created.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMapSkill = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/career-skills', mapForm);
      setSuccess('Skill mapped to career.');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading skills..." />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Skill & Career Mapping Management</h1>
      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleCreateSkill} className="card-surface p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Create New Skill</h2>
          <input
            type="text"
            required
            placeholder="Skill Name"
            value={skillForm.name}
            onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
            className="input-field"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={skillForm.category}
              onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
              className="input-field"
            >
              <option value="technical">Technical</option>
              <option value="tool">Tool</option>
              <option value="soft">Soft Skill</option>
            </select>
            <select
              value={skillForm.difficulty}
              onChange={(e) => setSkillForm({ ...skillForm, difficulty: e.target.value })}
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Skill Description"
            value={skillForm.description}
            onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" /> Create Skill
          </button>
        </form>

        <form onSubmit={handleMapSkill} className="card-surface p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Map Skill to Career</h2>
          <select
            required
            value={mapForm.careerId}
            onChange={(e) => setMapForm({ ...mapForm, careerId: e.target.value })}
            className="input-field"
          >
            <option value="">Select Career</option>
            {careers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select
            required
            value={mapForm.skillId}
            onChange={(e) => setMapForm({ ...mapForm, skillId: e.target.value })}
            className="input-field"
          >
            <option value="">Select Skill</option>
            {skills.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={mapForm.importance}
              onChange={(e) => setMapForm({ ...mapForm, importance: e.target.value })}
              className="input-field"
            >
              <option value="must_have">Must Have</option>
              <option value="important">Important</option>
              <option value="additional">Additional</option>
            </select>
            <select
              value={mapForm.requiredProficiency}
              onChange={(e) => setMapForm({ ...mapForm, requiredProficiency: e.target.value })}
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">
            <Link2 className="w-4 h-4" /> Map Skill to Career
          </button>
        </form>
      </div>

      <div className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 mb-3">All Skills ({skills.length})</h2>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <Badge key={s._id} variant="blue">{s.name} ({s.difficulty})</Badge>
          ))}
        </div>
      </div>
    </div>
  );
};

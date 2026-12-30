import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge } from '../../components/UI';

export const AdminInterviewBankPage = () => {
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({
    roleTitle: '',
    category: 'Technical',
    difficulty: 'Beginner',
    topic: '',
    questionText: '',
    expectedKeyPoints: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/interview-questions');
      setQuestions(data.questions || []);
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
      await api.post('/admin/interview-questions', {
        ...form,
        expectedKeyPoints: form.expectedKeyPoints.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setForm({ roleTitle: '', category: 'Technical', difficulty: 'Beginner', topic: '', questionText: '', expectedKeyPoints: '' });
      setSuccess('Interview question added to bank.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/interview-questions/${id}`);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Interview Question Bank</h1>
      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form onSubmit={handleCreate} className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Add Bank Question</h2>
        <div className="grid sm:grid-cols-4 gap-3">
          <input type="text" required placeholder="Role Title" value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} className="input-field" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
            <option>Technical</option>
            <option>HR</option>
            <option>Behavioral</option>
            <option>Scenario-based</option>
          </select>
          <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="input-field">
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
          <input type="text" placeholder="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="input-field" />
        </div>
        <textarea rows={2} required placeholder="Interview Question" value={form.questionText} onChange={(e) => setForm({ ...form, questionText: e.target.value })} className="input-field" />
        <input type="text" placeholder="Expected Key Points (comma-separated)" value={form.expectedKeyPoints} onChange={(e) => setForm({ ...form, expectedKeyPoints: e.target.value })} className="input-field" />
        <button type="submit" className="btn-primary">
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading interview bank..." />
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q._id} className="card-surface p-4 flex items-start justify-between gap-4">
              <div>
                <div className="flex gap-2 mb-1">
                  <Badge variant="purple">{q.category}</Badge>
                  <Badge variant="blue">{q.difficulty}</Badge>
                  {q.roleTitle && <Badge variant="slate">{q.roleTitle}</Badge>}
                </div>
                <p className="text-sm font-semibold text-slate-900">{q.questionText}</p>
              </div>
              <button onClick={() => handleDelete(q._id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

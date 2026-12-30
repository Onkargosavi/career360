import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge } from '../../components/UI';

export const AdminQuizzesPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    title: '',
    skill: '',
    difficulty: 'Beginner',
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctIndex: 0,
    explanation: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [qRes, sRes] = await Promise.all([api.get('/admin/quizzes'), api.get('/skills')]);
      setQuizzes(qRes.data.quizzes || []);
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
      await api.post('/admin/quizzes', {
        title: form.title,
        skill: form.skill,
        difficulty: form.difficulty,
        questions: [
          {
            questionText: form.questionText,
            questionType: 'mcq',
            options: [form.optionA, form.optionB, form.optionC, form.optionD],
            correctOptionIndices: [Number(form.correctIndex)],
            explanation: form.explanation,
            marks: 1,
          },
        ],
      });
      setSuccess('Quiz created successfully.');
      setForm({ ...form, title: '', questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', explanation: '' });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTogglePublish = async (q) => {
    await api.put(`/admin/quizzes/${q._id}`, { isPublished: !q.isPublished });
    await loadData();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/quizzes/${id}`);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Quiz Management</h1>
      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form onSubmit={handleCreate} className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Create New Quiz (with Initial Question)</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Quiz Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <select
            required
            value={form.skill}
            onChange={(e) => setForm({ ...form, skill: e.target.value })}
            className="input-field"
          >
            <option value="">Select Skill</option>
            {skills.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="input-field"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
        <input
          type="text"
          required
          placeholder="Question Text"
          value={form.questionText}
          onChange={(e) => setForm({ ...form, questionText: e.target.value })}
          className="input-field"
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="text" required placeholder="Option A" value={form.optionA} onChange={(e) => setForm({ ...form, optionA: e.target.value })} className="input-field" />
          <input type="text" required placeholder="Option B" value={form.optionB} onChange={(e) => setForm({ ...form, optionB: e.target.value })} className="input-field" />
          <input type="text" required placeholder="Option C" value={form.optionC} onChange={(e) => setForm({ ...form, optionC: e.target.value })} className="input-field" />
          <input type="text" required placeholder="Option D" value={form.optionD} onChange={(e) => setForm({ ...form, optionD: e.target.value })} className="input-field" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <select
            value={form.correctIndex}
            onChange={(e) => setForm({ ...form, correctIndex: Number(e.target.value) })}
            className="input-field"
          >
            <option value={0}>Correct Answer: Option A</option>
            <option value={1}>Correct Answer: Option B</option>
            <option value={2}>Correct Answer: Option C</option>
            <option value={3}>Correct Answer: Option D</option>
          </select>
          <input
            type="text"
            placeholder="Explanation"
            value={form.explanation}
            onChange={(e) => setForm({ ...form, explanation: e.target.value })}
            className="input-field"
          />
        </div>
        <button type="submit" className="btn-primary">
          <Plus className="w-4 h-4" /> Create Quiz
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading quizzes..." />
      ) : (
        <div className="space-y-3">
          {quizzes.map((q) => (
            <div key={q._id} className="card-surface p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={q.source === 'ai' ? 'purple' : 'blue'}>{q.source.toUpperCase()}</Badge>
                  <Badge variant={q.isPublished ? 'green' : 'amber'}>{q.isPublished ? 'Published' : 'Draft'}</Badge>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">{q.title}</p>
                <p className="text-xs text-slate-500">
                  Skill: {q.skill?.name} • {q.difficulty} • {q.questions?.length || 0} questions
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleTogglePublish(q)} className="btn-secondary py-1.5 px-3 text-xs">
                  {q.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button onClick={() => handleDelete(q._id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

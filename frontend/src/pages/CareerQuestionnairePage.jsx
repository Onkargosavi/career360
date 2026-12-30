import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, Info } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ErrorAlert, Badge, SuccessAlert } from '../components/UI';

const INTEREST_OPTIONS = [
  'Web Development',
  'Backend APIs',
  'Data & Analytics',
  'Machine Learning & AI',
  'UI/UX Design',
  'Cloud & DevOps',
  'Cybersecurity',
];

export const CareerQuestionnairePage = () => {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    educationalBackground: 'B.Tech Computer Science',
    technicalInterests: ['Web Development'],
    preferredWorkType: 'Building full-stack applications',
    programmingInterest: 4,
    analyticalInterest: 3,
    designInterest: 3,
    problemSolvingInterest: 4,
    existingSkills: '',
    learningPreference: 'mixed',
    careerGoals: 'Land a software or tech role as a fresher with strong practical projects.',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectMsg, setSelectMsg] = useState('');

  useEffect(() => {
    api
      .get('/career-recommendations/history')
      .then(({ data }) => setHistory(data.history || []))
      .catch(() => {});
  }, []);

  const toggleInterest = (item) => {
    setForm((prev) => ({
      ...prev,
      technicalInterests: prev.technicalInterests.includes(item)
        ? prev.technicalInterests.filter((i) => i !== item)
        : [...prev.technicalInterests, item],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const payload = {
        ...form,
        existingSkills: form.existingSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const { data } = await api.post('/career-recommendations', payload);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCareer = async (careerId) => {
    try {
      const { data } = await api.put('/users/select-career', { careerId });
      await refreshUser();
      setSelectMsg(data.message);
      setTimeout(() => navigate('/skill-analysis'), 1000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Career Recommendation Questionnaire</h1>
        <p className="text-sm text-slate-500">
          Share your interests and background to discover career paths worth exploring. You always make the final decision.
        </p>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={selectMsg} />

      <form onSubmit={handleSubmit} className="card-surface p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Educational Background</label>
            <input
              type="text"
              required
              value={form.educationalBackground}
              onChange={(e) => setForm({ ...form, educationalBackground: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Type of Work</label>
            <input
              type="text"
              required
              value={form.preferredWorkType}
              onChange={(e) => setForm({ ...form, preferredWorkType: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Technical Interests</label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => {
              const active = form.technicalInterests.includes(item);
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleInterest(item)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { key: 'programmingInterest', label: 'Programming Interest' },
            { key: 'analyticalInterest', label: 'Analytical / Data Interest' },
            { key: 'designInterest', label: 'UI/UX Design Interest' },
            { key: 'problemSolvingInterest', label: 'Problem-Solving Interest' },
          ].map((slider) => (
            <div key={slider.key} className="p-3 rounded-xl bg-slate-50">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>{slider.label}</span>
                <span className="text-blue-600">{form[slider.key]}/5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={form[slider.key]}
                onChange={(e) => setForm({ ...form, [slider.key]: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Existing Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.existingSkills}
              onChange={(e) => setForm({ ...form, existingSkills: e.target.value })}
              className="input-field"
              placeholder="HTML, CSS, JavaScript, Python, SQL"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Preference</label>
            <select
              value={form.learningPreference}
              onChange={(e) => setForm({ ...form, learningPreference: e.target.value })}
              className="input-field"
            >
              <option value="mixed">Mixed</option>
              <option value="hands_on">Hands-on Projects</option>
              <option value="video">Video Tutorials</option>
              <option value="reading">Documentation & Articles</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Career Goals</label>
          <textarea
            rows={2}
            required
            value={form.careerGoals}
            onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
            className="input-field"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          <Sparkles className="w-4 h-4" />
          {loading ? 'Analyzing Your Profile...' : 'Get Career Suggestions'}
        </button>
      </form>

      {result && (
        <div className="space-y-4">
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-xs text-blue-800 flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{result.disclaimer}</p>
              {result.aiWarning && (
                <p className="mt-1 text-amber-700">
                  Note: AI explanation unavailable ({result.aiWarning}). Showing transparent score-based suggestions.
                </p>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {result.record.recommendations.map((rec) => (
              <div key={rec.careerName} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-base font-bold text-slate-900">{rec.careerName}</h3>
                    <Badge variant="green">{rec.matchScore}% Alignment</Badge>
                  </div>
                  <p className="text-sm text-slate-600">{rec.explanation}</p>
                  <ul className="mt-3 space-y-1 text-xs text-slate-600">
                    {rec.whyWorthExploring?.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => handleSelectCareer(rec.career)}
                  className="btn-secondary mt-4 w-full text-xs"
                >
                  Choose {rec.careerName}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {history.length > 0 && !result && (
        <div className="card-surface p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Previous Questionnaire Runs</h2>
          <div className="space-y-2">
            {history.slice(0, 3).map((h) => (
              <div key={h._id} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                <span>
                  Top suggestion: <strong>{h.recommendations?.[0]?.careerName}</strong> ({h.recommendations?.[0]?.matchScore}%)
                </span>
                <span className="text-slate-400">{new Date(h.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

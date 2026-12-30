import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, Play, Clock, History } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

export const SkillAssessmentPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [skills, setSkills] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState(searchParams.get('skillId') || '');
  const [difficulty, setDifficulty] = useState('All');
  const [aiDifficulty, setAiDifficulty] = useState('Beginner');
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sRes, qRes, aRes] = await Promise.all([
        api.get('/skills'),
        api.get('/quizzes', {
          params: {
            skillId: selectedSkill || undefined,
            difficulty: difficulty !== 'All' ? difficulty : undefined,
          },
        }),
        api.get('/quiz-attempts'),
      ]);
      setSkills(sRes.data.skills || []);
      setQuizzes(qRes.data.quizzes || []);
      setAttempts(aRes.data.attempts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedSkill, difficulty]);

  const handleGenerateAI = async () => {
    if (!selectedSkill) {
      setError('Please select a specific skill first to generate an AI quiz.');
      return;
    }
    setGenerating(true);
    setError('');
    try {
      const { data } = await api.post('/quizzes/generate-ai', {
        skillId: selectedSkill,
        careerId: user?.selectedCareer?._id || user?.selectedCareer || undefined,
        difficulty: aiDifficulty,
        count: 5,
      });
      navigate(`/quiz/${data.quiz._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Skill Assessments & Quizzes</h1>
        <p className="text-sm text-slate-500">
          Take verified quizzes or generate a tailored Gemini AI quiz for any skill.
        </p>
      </div>

      <ErrorAlert message={error} />

      {/* Filter & AI Generator Bar */}
      <div className="card-surface p-5 grid md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Filter by Skill</label>
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="input-field"
          >
            <option value="">All Skills</option>
            {skills.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Filter Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="input-field"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">AI Quiz Difficulty</label>
          <select
            value={aiDifficulty}
            onChange={(e) => setAiDifficulty(e.target.value)}
            className="input-field"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
        <button onClick={handleGenerateAI} disabled={generating} className="btn-primary">
          <Sparkles className="w-4 h-4" />
          {generating ? 'Generating Quiz...' : 'Generate AI Quiz'}
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading quizzes..." />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((q) => (
            <div key={q._id} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant={q.difficulty === 'Advanced' ? 'purple' : q.difficulty === 'Intermediate' ? 'amber' : 'green'}>
                    {q.difficulty}
                  </Badge>
                  <Badge variant={q.source === 'ai' ? 'blue' : 'slate'}>
                    {q.source === 'ai' ? 'AI Generated' : 'Curated'}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-slate-900">{q.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Skill: <strong>{q.skill?.name}</strong> • {q.questions?.length || 0} questions
                </p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {q.timeLimitMinutes} mins • Pass: {q.passingPercentage}%
                </p>
              </div>
              <Link to={`/quiz/${q._id}`} className="btn-primary mt-5 w-full text-xs">
                <Play className="w-3.5 h-3.5" /> Start Quiz
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Quiz History */}
      <div className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <History className="w-4 h-4 text-blue-600" />
          Recent Quiz Attempts ({attempts.length})
        </h2>
        {attempts.length === 0 ? (
          <p className="text-sm text-slate-500">You haven&apos;t taken any quizzes yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="pb-2">Quiz</th>
                  <th className="pb-2">Skill</th>
                  <th className="pb-2">Score</th>
                  <th className="pb-2">Proficiency</th>
                  <th className="pb-2">Date</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.map((a) => (
                  <tr key={a._id}>
                    <td className="py-3 font-medium text-slate-800">{a.quiz?.title || 'Quiz'}</td>
                    <td className="py-3 text-slate-600">{a.skill?.name}</td>
                    <td className="py-3">
                      <Badge variant={a.passed ? 'green' : 'red'}>{a.percentage}%</Badge>
                    </td>
                    <td className="py-3 text-slate-600">{a.proficiencyAwarded}</td>
                    <td className="py-3 text-xs text-slate-400">{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 text-right">
                      <Link to={`/quiz-results/${a._id}`} className="text-xs font-semibold text-blue-600 hover:underline">
                        View Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

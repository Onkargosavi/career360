import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, Send, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ErrorAlert, Badge } from '../components/UI';

export const MockInterviewPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [config, setConfig] = useState({
    roleTitle: user?.selectedCareer?.name || 'MERN Stack Developer',
    difficulty: 'Beginner',
    category: 'Technical',
    totalQuestions: 5,
    useBank: false,
  });

  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [lastFeedback, setLastFeedback] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/interviews')
      .then(({ data }) => setHistory(data.interviews || []))
      .catch(() => {});
  }, []);

  const handleStart = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/interviews/start', {
        ...config,
        careerId: user?.selectedCareer?._id || undefined,
      });
      setSession(data.interview);
      setQuestions(data.questions);
      setCurrentIndex(0);
      setLastFeedback(null);
      setAnswerText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!session || !questions[currentIndex]) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/interviews/${session._id}/answer`, {
        questionId: questions[currentIndex]._id,
        answerText,
      });
      setLastFeedback(data.answer);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNextOrFinish = async () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setAnswerText('');
      setLastFeedback(null);
    } else {
      setLoading(true);
      try {
        await api.post(`/interviews/${session._id}/finish`);
        navigate(`/interview-report/${session._id}`);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }
  };

  if (session && questions.length > 0) {
    const q = questions[currentIndex];
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="purple">{session.category} • {session.difficulty}</Badge>
            <h1 className="text-xl font-bold text-slate-900 mt-1">{session.roleTitle} Mock Interview</h1>
          </div>
          <span className="text-sm font-semibold text-blue-600">
            Question {currentIndex + 1} of {questions.length}
          </span>
        </div>

        <ErrorAlert message={error} />

        <div className="card-surface p-6 space-y-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Topic: {q.topic}</p>
          <p className="text-lg font-semibold text-slate-900">{q.questionText}</p>

          {!lastFeedback ? (
            <form onSubmit={handleSubmitAnswer} className="space-y-4 pt-2">
              <textarea
                rows={6}
                required
                minLength={5}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your detailed answer here..."
                className="input-field"
              />
              <button type="submit" disabled={loading} className="btn-primary">
                <Send className="w-4 h-4" />
                {loading ? 'Evaluating Answer...' : 'Submit Answer'}
              </button>
            </form>
          ) : (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">AI Evaluation</span>
                <Badge variant={lastFeedback.score >= 70 ? 'green' : 'amber'}>
                  Score: {lastFeedback.score}/100
                </Badge>
              </div>
              <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl">
                {lastFeedback.evaluation?.feedback}
              </p>
              {lastFeedback.evaluation?.missingConcepts?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Missing Concepts:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {lastFeedback.evaluation.missingConcepts.map((c, i) => (
                      <Badge key={i} variant="amber">{c}</Badge>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={handleNextOrFinish} disabled={loading} className="btn-primary">
                {currentIndex + 1 < questions.length ? 'Next Question' : 'Finish & Generate Final Report'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Mock Interview</h1>
        <p className="text-sm text-slate-500">
          Practice text-based interviews evaluated by Gemini AI. Scores are practice indicators, not guarantees of real interview outcomes.
        </p>
      </div>

      <ErrorAlert message={error} />

      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleStart} className="card-surface p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Mic className="w-4 h-4 text-violet-600" /> Configure Interview Session
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Role</label>
            <input
              type="text"
              required
              value={config.roleTitle}
              onChange={(e) => setConfig({ ...config, roleTitle: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={config.category}
                onChange={(e) => setConfig({ ...config, category: e.target.value })}
                className="input-field"
              >
                <option value="Technical">Technical</option>
                <option value="HR">HR</option>
                <option value="Behavioral">Behavioral</option>
                <option value="Scenario-based">Scenario-based</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
              <select
                value={config.difficulty}
                onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}
                className="input-field"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Number of Questions</label>
            <input
              type="number"
              min={2}
              max={10}
              value={config.totalQuestions}
              onChange={(e) => setConfig({ ...config, totalQuestions: Number(e.target.value) })}
              className="input-field"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={config.useBank}
              onChange={(e) => setConfig({ ...config, useBank: e.target.checked })}
            />
            Use curated Admin Question Bank instead of AI question generation
          </label>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Starting Interview...' : 'Start Mock Interview'}
          </button>
        </form>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Past Mock Interviews ({history.length})</h2>
          {history.length === 0 ? (
            <p className="text-sm text-slate-500">No mock interviews completed yet.</p>
          ) : (
            <div className="space-y-3">
              {history.map((h) => (
                <Link
                  key={h._id}
                  to={`/interview-report/${h._id}`}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{h.roleTitle}</p>
                    <p className="text-xs text-slate-500">
                      {h.category} • {h.difficulty} • {new Date(h.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={h.status === 'completed' ? 'green' : 'amber'}>
                    {h.status === 'completed' ? `${h.totalScore}/100` : 'In Progress'}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorAlert, EmptyState, Badge, StatCard } from '../components/UI';

export const SkillAnalysisPage = () => {
  const { user } = useAuth();
  const [gap, setGap] = useState(null);
  const [aiAdvice, setAiAdvice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');

  const loadGap = async () => {
    if (!user?.selectedCareer) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/skill-assessment/gap');
      setGap(data.gapAnalysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGap();
  }, [user?.selectedCareer]);

  const handleExplainAI = async () => {
    setAiLoading(true);
    setError('');
    try {
      const { data } = await api.post('/skill-assessment/gap/explain', {});
      setAiAdvice(data.aiAdvice);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Calculating skill gaps..." />;

  if (!user?.selectedCareer) {
    return (
      <EmptyState
        title="No Target Career Selected"
        description="Select a career in Career Explorer to compare your assessed skills against required career skills."
        action={
          <Link to="/careers" className="btn-primary">
            Explore Careers
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Skill Gap Analysis</h1>
          <p className="text-sm text-slate-500">
            Target Career: <strong>{gap?.career?.name}</strong> • Transparent calculation from your quiz records
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExplainAI} disabled={aiLoading} className="btn-primary">
            <Sparkles className="w-4 h-4" />
            {aiLoading ? 'Generating Advice...' : 'AI Gap Recommendations'}
          </button>
          <Link to="/roadmap" className="btn-secondary">
            Go to Roadmap
          </Link>
        </div>
      </div>

      <ErrorAlert message={error} onRetry={loadGap} />

      {gap && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Skill Coverage" value={`${gap.coveragePercentage}%`} subtitle="Based on verified scores" color="blue" />
            <StatCard title="Mastered" value={gap.masteredCount} icon={CheckCircle2} color="green" />
            <StatCard title="Needs Improvement" value={gap.inProgressCount} icon={AlertTriangle} color="amber" />
            <StatCard title="Not Learned" value={gap.missingCount} icon={XCircle} color="purple" />
          </div>

          {aiAdvice && (
            <div className="card-surface p-6 border-violet-200 bg-violet-50/40 space-y-3">
              <h2 className="text-base font-bold text-violet-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-600" /> Gemini AI Gap Explanation
              </h2>
              <p className="text-sm text-slate-700">{aiAdvice.summary}</p>
              <div className="grid md:grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-xs font-bold text-slate-700 uppercase mb-1.5">Priority Focus</p>
                  <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                    {aiAdvice.priorityFocus?.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700 uppercase mb-1.5">Concrete Action Plan</p>
                  <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                    {aiAdvice.actionPlan?.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {[
              { title: 'Mastered Skills', items: gap.mastered, badge: 'green', empty: 'Complete advanced quizzes to master skills.' },
              { title: 'Needs Improvement', items: gap.needsImprovement, badge: 'amber', empty: 'No skills currently in progress.' },
              { title: 'Missing / Not Learned', items: gap.notLearned, badge: 'red', empty: 'You have started all required skills!' },
            ].map((col) => (
              <div key={col.title} className="card-surface p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  {col.title} ({col.items.length})
                </h3>
                {col.items.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4">{col.empty}</p>
                ) : (
                  <div className="space-y-2.5">
                    {col.items.map((s) => (
                      <div key={s.skillId} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{s.name}</p>
                          <p className="text-xs text-slate-500">
                            {s.importance.replace('_', ' ')} • High: {s.highestQuizScore}%
                          </p>
                        </div>
                        <Link
                          to={`/assessments?skillId=${s.skillId}`}
                          className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-0.5 shrink-0"
                        >
                          Quiz <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

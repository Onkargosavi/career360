import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Map, CheckCircle2, Clock, ExternalLink, Play } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorAlert, EmptyState, Badge, SuccessAlert } from '../components/UI';

export const LearningRoadmapPage = () => {
  const { user } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [evidenceInputs, setEvidenceInputs] = useState({});

  const loadRoadmap = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/roadmaps/my');
      setRoadmap(data.roadmap);
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, [user?.selectedCareer]);

  const handleGenerate = async (mode) => {
    setGenerating(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/roadmaps/generate', { mode });
      setRoadmap(data.roadmap);
      setTasks(data.tasks || []);
      setSuccess(`Roadmap generated (${mode === 'ai' ? 'AI Personalized' : 'Structured Career Plan'}).`);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleTaskUpdate = async (taskId, status) => {
    setError('');
    try {
      const { data } = await api.patch(`/roadmaps/tasks/${taskId}`, {
        status,
        projectEvidenceUrl: evidenceInputs[taskId],
      });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? data.task : t)));
      setRoadmap(data.roadmap);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your learning roadmap..." />;

  if (!user?.selectedCareer) {
    return (
      <EmptyState
        title="Select a Career First"
        description="Choose your target career in Career Explorer to generate a personalized learning roadmap."
        action={<Link to="/careers" className="btn-primary">Explore Careers</Link>}
      />
    );
  }

  // Group tasks by stage
  const stages = [];
  const stageMap = new Map();
  for (const t of tasks) {
    if (!stageMap.has(t.stageNumber)) {
      const grp = { stageNumber: t.stageNumber, stageTitle: t.stageTitle, tasks: [] };
      stageMap.set(t.stageNumber, grp);
      stages.push(grp);
    }
    stageMap.get(t.stageNumber).tasks.push(t);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Personalized Learning Roadmap</h1>
          <p className="text-sm text-slate-500">
            Tailored to your selected career, missing skills, and quiz performance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => handleGenerate('structured')} disabled={generating} className="btn-secondary">
            <Map className="w-4 h-4" />
            {generating ? 'Working...' : roadmap ? 'Rebuild Structured' : 'Create Structured Roadmap'}
          </button>
          <button onClick={() => handleGenerate('ai')} disabled={generating} className="btn-primary">
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating AI Roadmap...' : 'Generate AI Roadmap'}
          </button>
        </div>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      {!roadmap ? (
        <EmptyState
          title="No Learning Roadmap Generated Yet"
          description="Create a structured roadmap from your skill gaps or generate an AI-personalized study plan with Gemini."
        />
      ) : (
        <>
          <div className="card-surface p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{roadmap.title}</h2>
                <p className="text-sm text-slate-600 mt-1">{roadmap.summary}</p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-2xl font-extrabold text-blue-600">{roadmap.progressPercentage}%</p>
                <p className="text-xs text-slate-500">
                  {roadmap.completedTasks} / {roadmap.totalTasks} tasks completed
                </p>
              </div>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                style={{ width: `${roadmap.progressPercentage}%` }}
              />
            </div>
            {roadmap.aiRecommendations && (
              <p className="text-xs text-violet-800 bg-violet-50 p-3 rounded-xl">
                <strong>Study Tip:</strong> {roadmap.aiRecommendations}
              </p>
            )}
          </div>

          <div className="space-y-6">
            {stages.map((stage) => (
              <div key={stage.stageNumber} className="card-surface p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-blue-600 text-white text-sm font-bold flex items-center justify-center">
                    {stage.stageNumber}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{stage.stageTitle}</h3>
                </div>

                <div className="space-y-3">
                  {stage.tasks.map((task) => (
                    <div
                      key={task._id}
                      className={`p-4 rounded-xl border transition ${
                        task.status === 'completed'
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : 'bg-slate-50/60 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">{task.topic}</h4>
                            <Badge variant={task.priority === 'High' ? 'red' : task.priority === 'Medium' ? 'amber' : 'slate'}>
                              {task.priority} Priority
                            </Badge>
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> ~{task.estimatedHours}h
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{task.description}</p>
                          {task.practicalTask && (
                            <p className="text-xs text-blue-700 bg-blue-50/70 px-2.5 py-1.5 rounded-lg mt-2">
                              <strong>Practical Task:</strong> {task.practicalTask}
                            </p>
                          )}
                          {task.resources?.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {task.resources.map((r, i) => (
                                <a
                                  key={i}
                                  href={r.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                                >
                                  {r.title} <ExternalLink className="w-3 h-3" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                          <div className="flex gap-2">
                            {task.status === 'pending' && (
                              <button
                                onClick={() => handleTaskUpdate(task._id, 'in_progress')}
                                className="btn-secondary py-1.5 px-3 text-xs"
                              >
                                <Play className="w-3 h-3" /> Start
                              </button>
                            )}
                            {task.status !== 'completed' ? (
                              <button
                                onClick={() => handleTaskUpdate(task._id, 'completed')}
                                className="btn-primary py-1.5 px-3 text-xs"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                              </button>
                            ) : (
                              <Badge variant="green">Completed</Badge>
                            )}
                          </div>
                          {task.skill && (
                            <Link
                              to={`/assessments?skillId=${task.skill._id || task.skill}`}
                              className="text-[11px] font-semibold text-violet-600 hover:underline"
                            >
                              Take Skill Quiz →
                            </Link>
                          )}
                        </div>
                      </div>

                      {task.status !== 'completed' && (
                        <div className="mt-3 flex gap-2">
                          <input
                            type="url"
                            placeholder="Optional project evidence URL (GitHub/demo)"
                            value={evidenceInputs[task._id] ?? task.projectEvidenceUrl ?? ''}
                            onChange={(e) => setEvidenceInputs({ ...evidenceInputs, [task._id]: e.target.value })}
                            className="input-field py-1.5 text-xs"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

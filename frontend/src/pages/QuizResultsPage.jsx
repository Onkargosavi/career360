import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, RotateCcw, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge, StatCard } from '../components/UI';

export const QuizResultsPage = () => {
  const { attemptId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/quiz-attempts/${attemptId}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) return <LoadingSpinner label="Loading quiz results..." />;
  if (error) return <ErrorAlert message={error} />;
  if (!data) return null;

  const { attempt, questionDetails } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/assessments" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600">
          <ArrowLeft className="w-4 h-4" /> Back to Skill Assessments
        </Link>
        <Link to={`/quiz/${attempt.quiz?._id || attempt.quiz}`} className="btn-secondary text-xs">
          <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
        </Link>
      </div>

      <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Badge variant={attempt.passed ? 'green' : 'red'}>
            {attempt.passed ? 'PASSED' : 'NEEDS PRACTICE'}
          </Badge>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">{attempt.quiz?.title}</h1>
          <p className="text-sm text-slate-500">
            Skill: <strong>{attempt.skill?.name}</strong> • Awarded Proficiency: <strong>{attempt.proficiencyAwarded}</strong>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-4xl font-extrabold text-blue-600">{attempt.percentage}%</p>
          <p className="text-xs text-slate-500">
            {attempt.marksObtained} / {attempt.totalMarks} marks
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Total Questions" value={attempt.totalQuestions} color="blue" />
        <StatCard title="Correct" value={attempt.correctCount} color="green" />
        <StatCard title="Incorrect" value={attempt.incorrectCount} color="amber" />
        <StatCard title="Time Taken" value={`${attempt.timeTakenSeconds}s`} color="purple" />
      </div>

      {attempt.weakTopics?.length > 0 && (
        <div className="card-surface p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-2">Topics Requiring Improvement</h2>
          <div className="flex flex-wrap gap-2">
            {attempt.weakTopics.map((t) => (
              <Badge key={t} variant="amber">{t}</Badge>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Detailed Answer Review</h2>
        {questionDetails.map((q, idx) => (
          <div key={q.questionId} className="card-surface p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900">
                {idx + 1}. {q.questionText}
              </p>
              {q.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500 shrink-0" />
              )}
            </div>
            <div className="space-y-1 text-xs">
              {q.options.map((opt, i) => {
                const isCorrectOpt = q.correctOptionIndices.includes(i);
                const isUserOpt = q.selectedIndices.includes(i);
                return (
                  <div
                    key={i}
                    className={`px-3 py-2 rounded-lg border ${
                      isCorrectOpt
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                        : isUserOpt
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-slate-50 border-slate-100 text-slate-600'
                    }`}
                  >
                    {opt} {isCorrectOpt && '✓'} {isUserOpt && !isCorrectOpt && '(Your Answer)'}
                  </div>
                );
              })}
            </div>
            {q.explanation && (
              <p className="text-xs text-slate-600 bg-blue-50/60 p-3 rounded-lg">
                <strong>Explanation:</strong> {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

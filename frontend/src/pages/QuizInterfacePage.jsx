import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Send, Play } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../components/UI';

export const QuizInterfacePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({}); // { questionId: [indices] }
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const submissionIdRef = useRef(`${id}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    api
      .get(`/quizzes/${id}/take`)
      .then(({ data }) => {
        setQuiz(data.quiz);
        setSecondsLeft((data.quiz.timeLimitMinutes || 15) * 60);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!started || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started]);

  const handleSelectOption = (question, optionIndex) => {
    setAnswers((prev) => {
      const current = prev[question._id] || [];
      if (question.questionType === 'multi_select') {
        const next = current.includes(optionIndex)
          ? current.filter((i) => i !== optionIndex)
          : [...current, optionIndex];
        return { ...prev, [question._id]: next };
      }
      return { ...prev, [question._id]: [optionIndex] };
    });
  };

  const handleSubmit = async () => {
    if (submitting || !quiz) return;
    setSubmitting(true);
    setError('');
    try {
      const totalSeconds = (quiz.timeLimitMinutes || 15) * 60;
      const timeTakenSeconds = Math.max(1, totalSeconds - secondsLeft);
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedIndices]) => ({
        questionId,
        selectedIndices,
      }));

      const { data } = await api.post('/quiz-attempts', {
        quizId: quiz._id,
        answers: formattedAnswers,
        timeTakenSeconds,
        submissionId: submissionIdRef.current,
      });

      navigate(`/quiz-results/${data.attempt._id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing quiz..." />;
  if (error && !quiz) return <ErrorAlert message={error} />;
  if (!quiz) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  if (!started) {
    return (
      <div className="max-w-2xl mx-auto card-surface p-8 space-y-5">
        <div className="flex items-center gap-2">
          <Badge variant="blue">{quiz.skill?.name}</Badge>
          <Badge variant="purple">{quiz.difficulty}</Badge>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{quiz.title}</h1>
        <p className="text-sm text-slate-600">{quiz.instructions}</p>
        <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 text-center">
          <div>
            <p className="text-xs text-slate-500">Questions</p>
            <p className="text-lg font-bold text-slate-900">{quiz.questions.length}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Time Limit</p>
            <p className="text-lg font-bold text-slate-900">{quiz.timeLimitMinutes} mins</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Passing Score</p>
            <p className="text-lg font-bold text-slate-900">{quiz.passingPercentage}%</p>
          </div>
        </div>
        <button onClick={() => setStarted(true)} className="btn-primary w-full">
          <Play className="w-4 h-4" /> Start Quiz Now
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="card-surface p-4 flex items-center justify-between sticky top-20 z-20">
        <div>
          <h1 className="text-base font-bold text-slate-900">{quiz.title}</h1>
          <p className="text-xs text-slate-500">
            Answered {Object.keys(answers).length} of {quiz.questions.length}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-sm font-bold ${
          secondsLeft < 60 ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-700'
        }`}>
          <Clock className="w-4 h-4" />
          {mins}:{secs}
        </div>
      </div>

      <ErrorAlert message={error} />

      <div className="space-y-4">
        {quiz.questions.map((q, idx) => {
          const selected = answers[q._id] || [];
          return (
            <div key={q._id} className="card-surface p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-blue-600">Question {idx + 1}</span>
                <Badge variant="slate">
                  {q.questionType === 'multi_select' ? 'Select all that apply' : q.questionType.replace('_', ' ')}
                </Badge>
              </div>
              <p className="text-sm font-semibold text-slate-900">{q.questionText}</p>
              <div className="space-y-2 pt-1">
                {q.options.map((opt, optIdx) => {
                  const isChecked = selected.includes(optIdx);
                  return (
                    <button
                      type="button"
                      key={optIdx}
                      onClick={() => handleSelectOption(q, optIdx)}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm transition flex items-center gap-3 ${
                        isChecked
                          ? 'border-blue-600 bg-blue-50 text-blue-900 font-medium'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs shrink-0 ${
                          isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pb-8">
        <button onClick={handleSubmit} disabled={submitting} className="btn-primary px-8">
          <Send className="w-4 h-4" />
          {submitting ? 'Evaluating...' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
};
